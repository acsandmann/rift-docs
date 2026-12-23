type Workspace = { name: string; order: HTMLButtonElement[]; selected?: HTMLButtonElement };

export function setupOverview(root: HTMLElement, state: () => Workspace[],
  active: () => Workspace, rect: (row: number, i: number) => number[],
  choose: (row: number, app?: HTMLButtonElement) => void,
  move: (app: HTMLButtonElement, from: number, to: number) => void,
  opened: () => void) {
  const view = root.querySelector<HTMLElement>("#overview")!;
  const toggle = root.querySelector<HTMLButtonElement>(".overview-toggle")!;
  const rows = [...view.querySelectorAll<HTMLElement>(".world")];
  const camera = view.querySelector<HTMLElement>(".camera")!;
  const zoomButtons = view.querySelectorAll<HTMLButtonElement>(".zoom-controls button");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const apps = [...root.querySelectorAll(".stage .window")];
  const icons = root.querySelectorAll(".dock [data-launch] img");
  let selected = 0;
  let zoom = 1;
  function setZoom(value: number) {
    const center = (camera.scrollTop + camera.clientHeight/2) / zoom;
    zoom = Math.min(2.75, Math.max(.68, value));
    camera.classList.toggle("zoomed",zoom > 1.35);
    camera.style.setProperty("--zoom", String(zoom));
    camera.scrollTop = center * zoom - camera.clientHeight/2;
    zoomButtons[1].textContent = Math.round(zoom*34)+"%";
  }
  zoomButtons[0].onclick = () => setZoom(zoom-.2);
  zoomButtons[1].onclick = () => setZoom(1);
  zoomButtons[2].onclick = () => setZoom(zoom+.2);
  function focusRow(index: number) {
    selected = index;
    rows.forEach((row,i) => {
      row.querySelector("button")!.setAttribute("aria-pressed",String(i === index));
      row.querySelector(".selected")?.classList.remove("selected");
      if (i === selected) {
        const workspace = state()[i];
        const slot = workspace.selected && workspace.order.indexOf(workspace.selected);
        if (slot !== undefined) row.querySelector(".mini")!.children[slot]?.classList.add("selected");
      }
    });
    const row = rows[index];
    camera.scrollTo({top:row.offsetTop+(row.clientHeight-camera.clientHeight)/2,
      behavior:reduced.matches ? "instant" : "smooth"});
  }
  zoomButtons[3].onclick = () => { setZoom(2.75); focusRow(selected); };
  zoomButtons[4].onclick = () => setZoom(1);
  zoomButtons[5].onclick = () => { show(false); choose(selected,state()[selected].selected); };
  function draw() {
    if (view.hidden) return;
    rows.forEach((row, index) => {
      const workspace = state()[index];
      const badge = row.querySelector("button")!;
      const count = workspace.order.length;
      const detail = document.createElement("span");
      detail.textContent = " · " + (count > 1 ? count+" windows" : workspace.order[0]?.dataset.app ?? "Empty");
      badge.replaceChildren();
      for (const app of workspace.order.slice(0,2)) {
        const icon = icons[apps.indexOf(app)];
        if (icon) badge.append(icon.cloneNode());
      }
      badge.append(workspace.name,detail);
      badge.setAttribute("aria-pressed",String(index === selected));
      const mini = row.querySelector<HTMLElement>(".mini")!;
      mini.replaceChildren();
      const select = (app?: HTMLButtonElement) => {
        const frame = mini.getBoundingClientRect();
        show(false);
        choose(index, app);
        if (!reduced.matches) {
          const stage = root.querySelector<HTMLElement>(".stage")!;
          const bounds = stage.getBoundingClientRect();
          stage.animate([
            {transformOrigin:"top left",transform:`translate(${frame.left-bounds.left}px,${frame.top-bounds.top}px) scale(${frame.width/bounds.width},${frame.height/bounds.height})`},
            {transformOrigin:"top left",transform:"none"},
          ],{duration:280,easing:"cubic-bezier(.19,1,.22,1)"});
        }
      };
      badge.onclick = () => focusRow(index);
      mini.onclick = event => { if (event.target === mini) select(); };
      workspace.order.forEach((app, i) => {
        const copy = app.cloneNode(true) as HTMLButtonElement;
        copy.hidden = copy.inert = false;
        copy.tabIndex = 0;
        copy.classList.toggle("selected",index === selected && workspace.selected === app);
        copy.setAttribute("aria-label",app.dataset.app + " in " + workspace.name);
        copy.removeAttribute("data-stacked");
        copy.removeAttribute("aria-pressed");
        copy.style.zIndex = String(workspace.selected === app ? 10 : i);
        const frame = rect(index, i);
        ["x","y","w","h"].forEach((key,j) => copy.style.setProperty("--"+key,String(frame[j])));
        mini.append(copy);
        let dragged = false;
        copy.onclick = event => { if (!dragged || !event.detail) select(app); };
        copy.onpointerdown = start => {
          if (start.button !== 0 || !start.isPrimary) return;
          dragged = false;
          copy.setPointerCapture(start.pointerId);
          let destination = -1;
          let ghost: HTMLElement | undefined;
          const bounds = view.getBoundingClientRect();
          copy.onpointermove = event => {
            if (Math.hypot(event.clientX-start.clientX,event.clientY-start.clientY) < 5 && !dragged) return;
            if (!ghost) {
              ghost = copy.cloneNode(true) as HTMLElement;
              ghost.inert = true;
              ghost.classList.add("ghost");
              const size = copy.getBoundingClientRect();
              ghost.style.width = size.width+"px";
              ghost.style.height = size.height+"px";
              ghost.style.zIndex = "70";
              view.append(ghost);
            }
            ghost.style.left = (event.clientX-bounds.left)+"px";
            ghost.style.top = (event.clientY-bounds.top)+"px";
            dragged = true;
            destination = rows.findIndex(other => {
              const box = other.getBoundingClientRect();
              return event.clientY >= box.top && event.clientY < box.bottom && event.clientX >= box.left && event.clientX <= box.right;
            });
            rows.forEach((other,j) => other.classList.toggle("target", j === destination && j !== index));
            copy.style.opacity = ".45";
          };
          const clear = () => {
            rows.forEach(other => other.classList.remove("target"));
            ghost?.remove();
            copy.style.opacity = "";
            copy.onpointermove = copy.onpointerup = null;
          };
          copy.onlostpointercapture = clear;
          copy.onpointerup = () => {
            clear();
            if (destination >= 0 && destination !== index) move(app,index,destination);
          };
        };
      });
    });
  }
  function show(visible: boolean, guided = false) {
    if (visible === !view.hidden) return;
    view.hidden = !visible;
    toggle.setAttribute("aria-expanded",String(visible));
    toggle.textContent = visible ? "Return to desktop" : "Open Overview";
    for (const element of view.parentElement!.children) {
      if (element instanceof HTMLElement && element !== view) element.inert = visible;
    }
    if (!visible) {
      rows.forEach(row => row.querySelector(".mini")!.replaceChildren());
      return;
    }
    selected = state().indexOf(active());
    setZoom(1);
    draw();
    if (!reduced.matches) {
      view.animate([{opacity:0},{opacity:1}],{duration:280,easing:"cubic-bezier(.19,1,.22,1)"});
      const index = state().indexOf(active());
      rows.forEach(row => row.animate([
        { transform:`translateY(${(1-index)*100}%) scale(2.85)`, transformOrigin:`50% ${(index-rows.indexOf(row)+.5)*100}%` },
        { transform:"none" },
      ], {duration:280,easing:"cubic-bezier(.19,1,.22,1)"}));
    }
    if (!guided) {
      opened();
      rows[state().indexOf(active())].querySelector("button")!.focus({preventScroll:true});
    }
  }
  const close = () => { show(false); toggle.focus({preventScroll:true}); };
  toggle.onclick = () => view.hidden ? show(true) : close();
  zoomButtons[6].onclick = close;
  return { draw, show, toggle, close, view };
}
