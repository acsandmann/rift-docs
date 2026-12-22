import { track } from "../../analytics";

class RiftDesktop extends HTMLElement {
  connectedCallback() {
    let started = false;
    const startDemo = (first: string) => {
      if (started) return;
      started = true;
      void track("demo_start", { source: "homepage", first });
    };
    this.addEventListener("click", event => {
      if ((event.target as Element).closest("button, .window, select")) startDemo("click");
    });
    const report = (name: string, data: Record<string, string | boolean>) => {
      startDemo(String(data.action ?? data.panel ?? name));
      void track(name, {
        workspace: space.name, windows: space.order.length,
        current_layout: tiling ? space.mode.dataset.mode! : "untiled", ...data,
      });
    };
    this.querySelector("#demo-keys")!.addEventListener("beforetoggle", event => {
      if ((event as ToggleEvent).newState === "open") report("demo_open", { panel: "shortcuts" });
    });
    const modes = [...this.querySelectorAll<HTMLButtonElement>("[data-mode]")];
    const descriptions = this.querySelectorAll<HTMLElement>(".description");
    const apps = [...this.querySelectorAll<HTMLButtonElement>(".window")];
    const reset = this.querySelector<HTMLButtonElement>(".reset")!;
    const current = this.querySelector(".current")!;
    const extraMenu = this.querySelector(".extra-menu")!;
    const status = this.querySelector('.sr-only[role="status"]')!;
    const menu = this.querySelector<HTMLElement>(".popover")!;
    const opener = this.querySelector<HTMLButtonElement>(".rift-status")!;
    const panels = menu.querySelectorAll<HTMLButtonElement>("[data-panel]");
    const lists = menu.querySelectorAll<HTMLElement>("[data-list]");
    const line = this.querySelector<HTMLElement>(".stackline")!;
    const tabs = line.querySelectorAll<HTMLButtonElement>("[data-tab]");
    const controls = this.querySelectorAll<HTMLButtonElement>("[data-space],[data-layout],[data-toggle]");
    const dock = this.querySelector<HTMLElement>(".dock")!;
    const previews = this.querySelectorAll<SVGElement>(".rift-status svg");
    const untiled = this.querySelector<HTMLElement>(".untiled")!;
    const stage = this.querySelector<HTMLElement>(".stage")!;
    const hint = this.querySelector<HTMLElement>(".drag-hint")!;
    const hintText = hint.querySelector("span")!;
    hint.hidden = false;
    const dismissHint = () => { hint.hidden = true; };
    this.addEventListener("pointerdown",dismissHint,{once:true,capture:true});
    this.addEventListener("keydown",dismissHint,{once:true,capture:true});
    // Safari leaves focus on the page after clicking a button. Keep the
    // next shortcut within the demo without listening for keys globally.
    this.addEventListener("click",event => {
      const button = (event.target as Element).closest("button");
      if (button && event.detail && document.activeElement !== button)
        button.focus({preventScroll:true});
    },{capture:true});
    const photos = this.querySelectorAll<HTMLImageElement>(".strip img");
    const photo = this.querySelector<HTMLImageElement>('[data-app="Photos"] .photo')!;
    const location = this.querySelector(".location")!;
    const cover = this.querySelector(".cover")!;
    const tasks = this.querySelectorAll<HTMLElement>(".note span");
    function choosePhoto(image: HTMLImageElement) {
      photo.src = image.dataset.full!;
      location.textContent = image.title;
      cover.textContent = image.title;
      photos.forEach(item => item.classList.toggle("chosen",item === image));
    }
    const destinations = [...this.querySelectorAll<HTMLButtonElement>("[data-workspace]")];
    const send = this.querySelector<HTMLSelectElement>(".send select")!;
    const sending = this.querySelector<HTMLElement>(".send strong")!;
    const empty = this.querySelector<HTMLElement>(".empty-space")!;
    const launchers = [...dock.querySelectorAll<HTMLButtonElement>("[data-launch]")];
    // Each app represents one window. The Dock follows its owner across workspaces.
    const newSpaces = () => [
      {indices:[0,1,2,3], layout:0},
      {indices:[4,5], layout:3},
      {indices:[6,7], layout:2},
    ].map(({indices,layout},index) => ({
      name: destinations[index].dataset.name!,
      order: indices.map(i => apps[i]),
      frames: [[2,4,56,72],[35,8,60,57],[9,40,42,55],[55,36,41,61],
               [11,9,51,69],[41,19,55,75],[22,30,60,64],[37,7,52,76]],
      selected: apps[indices[0]], mode: modes[layout], pairIndex: 2, zoom: false,
    }));
    let spaces = newSpaces();
    let space = spaces[0];
    type Workspace = typeof space;
    function removeWindow(source: Workspace, app: HTMLButtonElement) {
      const from = source.order.indexOf(app);
      if (from < 0) return;
      source.order.splice(from,1);
      source.zoom = false;
      if (source.selected === app) source.selected = source.order[Math.min(from,source.order.length-1)];
      source.pairIndex = Math.max(2, Math.min(source.pairIndex,source.order.length-1));
    }
    function transfer(app: HTMLButtonElement, index: number, method: string) {
      const destination = spaces[index];
      if (destination === space || !space.order.includes(app)) return;
      report("demo_window_move", { action: "transfer", method, destination_layout: destination.mode.dataset.mode!, from: space.name, to: destination.name });
      removeWindow(space,app);
      destination.order.push(app);
      destination.selected = app;
      destination.zoom = false;
      render();
      notify(`${app.dataset.app} moved to ${destination.name}`);
      if (document.activeElement === document.body) destinations[spaces.indexOf(space)].focus({preventScroll:true});
    }
    function switchTo(index: number, method: string) {
      if (space !== spaces[index]) {
        report("demo_workspace_switch", { method, from: space.name, to: spaces[index].name });
      }
      const hadWindowFocus = stage.contains(document.activeElement);
      const previous = spaces.indexOf(space);
      space = spaces[index];
      preferences.hidden = notice.hidden = true;
      render();
      if (hadWindowFocus) (space.selected ?? destinations[index]).focus({preventScroll:true});
      if (previous !== index && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        stage.animate([{opacity:.25,transform:`translateX(${Math.sign(index-previous)*7}%)`},
          {opacity:1,transform:"translateX(0)"}],{duration:245,easing:"cubic-bezier(.2,.8,.2,1)"});
      }
    }
    destinations.forEach((button,index) => {
      button.onclick = event => {
        if (event.shiftKey) transfer(space.selected,index,"strip");
        else switchTo(index,"strip");
      };
    });
    // A horizontal trackpad gesture switches once, including its inertial tail.
    let lastWheel = 0, travel = 0, switched = false;
    stage.addEventListener("wheel", event => {
      if (event.ctrlKey || !running || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (event.timeStamp-lastWheel > 180) {
        travel = 0;
        switched = false;
      }
      lastWheel = event.timeStamp;
      travel += event.deltaX;
      if (!switched && Math.abs(travel) >= 70) {
        switched = true;
        switchTo((spaces.indexOf(space)+Math.sign(travel)+spaces.length)%spaces.length,"gesture");
      }
    },{passive:false});
    send.onchange = () => {
      if (!send.value) return;
      const index = Number(send.value);
      send.value = "";
      transfer(space.selected,index,"move_menu");
      destinations[index].focus({preventScroll:true});
    };
    let tiling = true;
    let showTabs = true;


    const finder = this.querySelector<HTMLElement>(".finder")!;
    const locations = finder.querySelectorAll<HTMLButtonElement>("[data-location]");
    const folders = finder.querySelectorAll<HTMLElement>(".files div");
    let lastLocation = 0;
    function openFinder(index: number) {
      closeMenu();
      lastLocation = index;
      finder.hidden = false;
      current.textContent = "Finder";
      extraMenu.textContent = "Go　 ";
      finder.querySelector("strong")!.textContent = locations[index].textContent;
      locations.forEach((button,i) => {
        button.setAttribute("aria-pressed", String(index === i));
        folders[i].hidden = index !== i;
      });
    }
    const finderButton = dock.querySelector<HTMLButtonElement>(".show-finder")!;
    finderButton.onclick = () => openFinder(lastLocation);
    dock.querySelector<HTMLButtonElement>(".trash")!.onclick = () => openFinder(3);
    locations.forEach((button,i) => button.onclick = () => openFinder(i));
    finder.querySelector<HTMLButtonElement>(".dismiss")!.onclick = () => {
      render();
      finderButton.focus({preventScroll:true});
    };
    const preferences = this.querySelector<HTMLElement>(".preferences")!;
    const notice = this.querySelector<HTMLElement>(".notice")!;
    let dismissNotice: number;
    function notify(message: string) {
      notice.textContent = message;
      notice.hidden = false;
      clearTimeout(dismissNotice);
      dismissNotice = window.setTimeout(() => notice.hidden = true, 2000);
    }
    function openPanel(name = "") {
      const parent = [...panels].find(button => button.dataset.panel === name);
      panels.forEach(button => button.setAttribute("aria-expanded", String(button === parent)));
      lists.forEach(list => {
        list.hidden = list.dataset.list !== name;
        if (!list.hidden && parent) {
          list.style.top = Math.min(parent.offsetTop - 4, menu.parentElement!.clientHeight - menu.offsetTop - list.offsetHeight - 6) + "px";
        }
      });
    }
    function closeMenu() {
      menu.hidden = true;
      opener.setAttribute("aria-expanded", "false");
      openPanel();
    }
    let running = true;
    opener.onclick = () => {
      if (!menu.hidden) return closeMenu();
      preferences.hidden = true;
      report("demo_open", { panel: "rift_menu" });
      menu.hidden = false;
      opener.setAttribute("aria-expanded","true");
      if (opener.matches(":focus-visible")) menu.querySelector("button")!.focus({preventScroll:true});
    };
    menu.querySelectorAll<HTMLElement>(":scope > button, :scope > a").forEach(item => {
      let timer: number;
      item.onpointermove = event => {
        if (event.pointerType !== "mouse") return;
        clearTimeout(timer);
        timer = window.setTimeout(() => openPanel(item.dataset.panel), 110);
      };
      item.onpointerleave = () => clearTimeout(timer);
      item.onpointerdown = () => clearTimeout(timer);
    });
    panels.forEach(button => button.onclick = () => {
      openPanel(button.dataset.panel);
      menu.querySelector<HTMLElement>(".submenu:not([hidden]) :is(button,a)")?.focus({preventScroll:true});
    });
    this.addEventListener("focusout", event => {
      if (event.relatedTarget && !this.contains(event.relatedTarget as Node)) closeMenu();
    });
    document.addEventListener("pointerdown", event => {
      const target = event.target as Element;
      if (!target.closest(".popover,.rift-status")) closeMenu();
      if (!target.closest(".preferences")) preferences.hidden = true;
    });
    const snapshot = (state: typeof space) => ({...state, order:[...state.order], frames:state.frames.map(frame => [...frame])});
    let master = spaces.map(snapshot);
    let saved = spaces.map(snapshot);
    this.querySelectorAll<HTMLButtonElement>(".popover button:not([data-panel]), .preferences button").forEach(button => {
      button.onclick = () => {
        const {layout, space: index, toggle, command, cycle} = button.dataset;
        const active = spaces.indexOf(space);
        if (layout !== undefined) {
          selectLayout(modes[Number(layout)], "menu");
        }
        if (index !== undefined || cycle) {
          switchTo(index !== undefined ? Number(index) : (active + Number(cycle) + spaces.length) % spaces.length,"menu");
          opener.focus({preventScroll:true});
          return;
        }
        if (toggle === "tiling") {
          tiling = !tiling;
          space.zoom = false;
        }
        if (toggle === "tabs") showTabs = !showTabs;
        if (toggle === "dock") dock.hidden = !dock.hidden;
        if (toggle) report("demo_setting", {
          setting: toggle, enabled: toggle === "tiling" ? tiling : toggle === "tabs" ? showTabs : !dock.hidden,
        });
        if (command && command !== "done") report("demo_command", { command });
        switch (command) {
          case "save":
            saved = spaces.map(snapshot);
            notify("Saved as Demo Layout");
            break;
          case "master":
            master = spaces.map(snapshot);
            notify("Master Layout updated");
            break;
          case "restore":
            space = spaces[active] = snapshot(saved[active]);
            for (const other of spaces) {
              if (other !== space) space.order.forEach(app => removeWindow(other,app));
            }
            break;
          case "restore-all":
          case "all":
            spaces = (command === "all" ? master : saved).map(snapshot);
            space = spaces[active];
            break;
          case "reload":
            showTabs = tiling = true;
            dock.hidden = false;
            notify("Demo configuration reloaded");
            break;
          case "quit":
            running = tiling = false;
            space.zoom = false;
            break;
        }
        preferences.hidden = command !== "settings" && !button.closest(".preferences");
        if (command === "done") preferences.hidden = true;
        render();
        if (command === "settings") preferences.querySelector("button")!.focus({preventScroll:true});
        else if (preferences.hidden) (running ? opener : reset).focus({preventScroll:true});
      };
    });
    this.querySelectorAll<HTMLButtonElement>("[data-launch],[data-tab]").forEach(button => {
      button.onclick = () => {
        const app = apps[Number(button.dataset.launch ?? button.dataset.tab)];
        const owner = spaces.find(other => other.order.includes(app));
        if (owner && owner !== space) {
          owner.selected = app;
          return switchTo(spaces.indexOf(owner),"dock");
        }
        space.selected = app;
        if (!owner) {
          report("demo_window", { action: "reopen", method: "dock" });
          space.order.push(app);
        }
        render();
      };
    });

    function closeWindow(app: HTMLButtonElement, method = "window") {
      if (!space.order.includes(app)) return;
      report("demo_window", { action: "close", method });
      removeWindow(space,app);
      render();
    }
    tabs.forEach((tab,i) => {
      const slot = tab.parentElement!;
      slot.querySelector<HTMLButtonElement>(".close-tab")!.onclick = () => closeWindow(apps[i], "stackline");
      tab.onpointerdown = start => {
        if (start.button !== 0 || !start.isPrimary) return;
        tab.setPointerCapture(start.pointerId);
        const from = space.order.indexOf(apps[i]);
        const first = line.classList.contains("pair") ? 2 : 0;
        let to = from;
        tab.onpointermove = event => {
          const dx = event.clientX - start.clientX;
          if (Math.abs(dx) < 4 && !slot.classList.contains("lift")) return;
          slot.classList.add("lift");
          const width = slot.offsetWidth;
          const clamp = (x:number) => Math.max(first,Math.min(space.order.length-1,x));
          to = clamp(from + Math.round(dx / width));
          slot.style.transform = `translateX(${(clamp(from+dx/width)-from)*width}px)`;
        };
        tab.onpointerup = () => {
          if (from !== to) report("demo_window_move", { action: "reorder", method: "stackline" });
          space.order.splice(to,0,...space.order.splice(from,1));
          space.selected = apps[i];
          render();
        };
        tab.onlostpointercapture = () => {
          slot.style.transform = "";
          slot.classList.remove("lift");
          tab.onpointermove = tab.onpointerup = null;
        };
      };
    });
    function renderChrome() {
      const {mode, order, selected, zoom} = space;
      const pair = mode === modes[0];
      if (order.indexOf(selected) >= 2) space.pairIndex = order.indexOf(selected);
      line.hidden = !tiling || zoom || !showTabs || (pair ? order.length < 4 : mode !== modes[4] || order.length < 2);
      line.classList.toggle("pair", pair);
      const count = Math.max(1,order.length - (pair ? 2 : 0));
      const selectedIndex = pair ? space.pairIndex - 2 : Math.max(0,order.indexOf(selected));
      const thumb = line.querySelector<HTMLElement>(".thumb")!;
      thumb.style.width = `calc((100% - .6cqw - ${count-1} * .2cqw) / ${count})`;
      thumb.style.transform = `translateX(calc(${selectedIndex*100}% + ${selectedIndex} * .2cqw))`;
      tabs.forEach((tab, i) => {
        const position = order.indexOf(apps[i]);
        const slot = tab.parentElement!;
        slot.hidden = position < (pair ? 2 : 0);
        slot.style.order = String(position);
        slot.classList.toggle("divider", !pair && position > 0 && position !== selectedIndex && position !== selectedIndex+1);
        tab.setAttribute("aria-pressed", String(pair ? position === space.pairIndex : apps[i] === selected));
      });
      launchers.forEach((button,i) => {
        const owner = spaces.find(other => other.order.includes(apps[i]));
        button.classList.toggle("closed", !owner);
        button.title = [apps[i].dataset.app,owner?.name].filter(Boolean).join(" · ");
      });
      empty.hidden = order.length !== 0;
      send.parentElement!.hidden = !order.length;
      sending.textContent = selected?.dataset.app ?? "";
      send.setAttribute("aria-label", `Move ${sending.textContent} to workspace`);
      destinations.forEach((button,i) => {
        const destination = spaces[i];
        button.setAttribute("aria-pressed",String(space === destination));
        send.options[i+1].disabled = space === destination;
        const members = button.querySelector<HTMLElement>(".members")!;
        const ids = destination.order.map(app => apps.indexOf(app));
        if (members.dataset.ids !== ids.join()) {
          members.dataset.ids = ids.join();
          members.replaceChildren(...ids.slice(0,4).map(id => launchers[id].querySelector("img")!.cloneNode()));
          if (ids.length > 4) members.append("+" + (ids.length-4));
          button.setAttribute("aria-label", destination.name + ", " + (destination.order.map(a=>a.dataset.app).join(", ") || "empty"));
        }
      });
      untiled.hidden = tiling;
      opener.hidden = !running;
      previews.forEach((svg,i) => {
        const state = spaces[i];
        svg.classList.toggle("active", state === space);
        // Punch a transparent outline around each miniature window, like Rift's status item.
        for (const group of ["mask g", ".tiles"]) {
          svg.querySelectorAll(group + " rect").forEach((tile,j) => {
            const [x,y,w,h] = j < state.order.length ? rectangle(j,state) : [0,0,0,0];
            const width = Math.min(100,x+w)-Math.max(0,x);
            const visible = width > 0 && (!state.zoom || state.order[j] === state.selected);
            tile.setAttribute("x",String(2.25+Math.max(0,x)*.155));
            tile.setAttribute("y",String(2.25+y*.105));
            tile.setAttribute("width",String(visible ? Math.max(2,width*.155) : 0));
            tile.setAttribute("height",String(h*.105));
          });
        }
      });
      controls.forEach(button => {
        const {layout, space:index, toggle} = button.dataset;
        const checked = layout !== undefined ? mode === modes[Number(layout)]
          : index !== undefined ? space === spaces[Number(index)]
          : toggle === "tiling" ? tiling : toggle === "tabs" ? showTabs : !dock.hidden;
        button.setAttribute("aria-pressed", String(checked));
      });
    }
    // Both the desktop and menu previews use percentages before gaps.
    function rectangle(index:number, state = space) {
      const active = state.order.indexOf(state.selected);
      const count = state.order.length;
      if (state.zoom && active === index) return [0,0,100,100];
      if (!tiling || state.mode.dataset.mode === "floating") return state.frames[index];
      if (count === 1) return [0,0,100,100];
      switch (state.mode.dataset.mode) {
        case "scrolling":
          return [22 + (index - active) * 56, 0, 56, 100];
        case "stack":
          return [index * 4, 0, 100 - (count-1)*4, 100];
        case "master-stack":
          return index === 0 ? [0,0,60,100] : [60,(index-1)*100/(count-1),40,100/(count-1)];
        case "bsp":
          if (count > 4) {
            const left = Math.ceil(count/2);
            const rows = index < left ? left : count-left;
            return [index < left ? 0 : 50,(index%left)*100/rows,50,100/rows];
          }
          if (count === 4) return [[0,0,50,56], [50,0,50,44], [0,56,50,44], [50,44,50,56]][index];
      }
      if (count === 2) return [index*50,0,50,100];
      return index === 0 ? [0,0,50,100] : [50,index === 1 ? 0 : 50,50,50];
    }
    function render() {
      finder.hidden = true;
      closeMenu();
      renderChrome();
      modes.forEach(mode => mode.setAttribute("aria-pressed",String(tiling && mode === space.mode)));
      descriptions.forEach((description,i) => description.hidden = !tiling || modes[i] !== space.mode);

      apps.forEach(app => app.hidden = !space.order.includes(app));
      space.order.forEach((app, i) => {
        const rect = rectangle(i);
        const pair = tiling && space.mode === modes[0] && space.order.length >= 4 && i >= 2;
        app.inert = space.zoom ? app !== space.selected : pair && i !== space.pairIndex;
        app.toggleAttribute("data-stacked", !line.hidden && (pair || space.mode === modes[4]));
        ["x", "y", "w", "h"].forEach((key, j) => app.style.setProperty("--" + key, String(rect[j])));
        app.style.zIndex = String(app === space.selected ? apps.length : i);
        app.setAttribute("aria-pressed", String(app === space.selected));
        app.tabIndex = app === space.selected ? 0 : -1;
      });
      if (!space.order.length) {
        current.textContent = "Finder";
        extraMenu.textContent = "Go　 ";
        status.textContent = space.name + " is empty";
        return;
      }
      current.textContent = space.selected.dataset.app!;
      extraMenu.textContent = current.textContent === "Photos" ? "Image　 Organize　 " : current.textContent === "Terminal" ? "Shell　 " : "";
      status.textContent = `Workspace ${spaces.indexOf(space)+1}, ${current.textContent}, position ${space.order.indexOf(space.selected)+1} of ${space.order.length}, ${tiling ? space.mode.dataset.mode : "tiling off"}${space.zoom ? ", zoomed" : ""}`;
    }

    // Select the closest visible pane in the requested direction.
    function directionalMove(key:string, swap:boolean) {
      if (!space.selected || space.zoom) return;
      const horizontal = key === "KeyH" || key === "KeyL";
      const sign = key === "KeyH" || key === "KeyK" ? -1 : 1;
      if (horizontal && (space.mode === modes[4] || space.mode === modes[1])) return move(sign,swap);
      const from = space.order.indexOf(space.selected);
      const center = (i:number) => {
        const [x,y,w,h] = rectangle(i);
        return [x+w/2,y+h/2];
      };
      const [x,y] = center(from);
      let best = Infinity, to = from;
      space.order.forEach((app,i) => {
        if (app.inert || i === from) return;
        const [cx,cy] = center(i);
        const forward = sign*(horizontal ? cx-x : cy-y);
        const distance = forward + Math.abs(horizontal ? cy-y : cx-x);
        if (forward > .01 && distance < best) {
          best = distance;
          to = i;
        }
      });
      if (to !== from) move(to-from,swap);
    }
    function move(step: number, swap: boolean, method = "keyboard") {
      if (space.order.length < 2) return;
      const from = space.order.indexOf(space.selected);
      const to = (from + step + space.order.length) % space.order.length;
      if (swap) {
        if (from !== to) report("demo_window_move", { action: "swap", method });
        [space.order[from], space.order[to]] = [space.order[to], space.order[from]];
        space.zoom = false;
      } else space.selected = space.order[to];
      render();
    }

    function selectLayout(mode: HTMLButtonElement, method: string) {
      if (space.mode !== mode || !tiling || !running || space.zoom) {
        report("layout_select", { layout: mode.dataset.mode!, method });
      }
      running = tiling = true;
      space.mode = mode;
      space.zoom = false;
    }
    modes.forEach(mode => {
      mode.onclick = event => {
        selectLayout(mode, event.detail ? "picker" : "keyboard");
        render();
      };
      mode.onkeydown = event => {
        const step = {ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[event.key];
        if (!step || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.stopPropagation();
        event.preventDefault();
        const next = modes[(modes.indexOf(mode)+step+modes.length)%modes.length];
        next.focus({preventScroll:true});
        next.click();
      };
    });
    reset.onclick = () => {
      report("demo_reset", {});
      lastLocation = 0;
      choosePhoto(photos[2]);
      tasks.forEach((task,i) => task.classList.toggle("done",i < 2));
      spaces = newSpaces();
      space = spaces[0];
      preferences.hidden = notice.hidden = true;
      running = tiling = showTabs = true;
      dock.hidden = false;
      render();
    };
    render();
    this.onkeydown = event => {


      if (!menu.hidden && ["ArrowDown","ArrowUp","ArrowRight","ArrowLeft"].includes(event.key)) {
        event.preventDefault();
        const target = event.target as HTMLElement;
        const list = target.closest<HTMLElement>(".submenu");
        const items = [...(list ?? menu).querySelectorAll<HTMLElement>(":scope > button, :scope > a")];
        if (event.key === "ArrowRight") {
          if (target.dataset.panel) target.click();
        } else if (event.key === "ArrowLeft") {
          if (list) {
            menu.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
            openPanel();
          }
        } else {
          const step = event.key === "ArrowDown" ? 1 : -1;
          const next = items[(items.indexOf(target)+step+items.length) % items.length];
          if (!list) openPanel();
          next.focus({preventScroll:true});
        }
        return;
      }
      if (event.key === "Escape" && !preferences.hidden) {
        preferences.hidden = true;
        opener.focus();
        return;
      }
      if (event.key === "Escape" && !menu.hidden) {
        closeMenu();
        opener.focus();
        return;
      }
      if (event.key === "Escape" && !finder.hidden) {
        render();
        finderButton.focus({preventScroll:true});
        return;
      }
      if (!running || event.target === send || !preferences.hidden || (event.target as Element).closest("#demo-keys")) return;
      if (event.altKey && !event.metaKey && !event.ctrlKey && /^Key[HJKL]$/.test(event.code)) {
        event.preventDefault();
        directionalMove(event.code,event.shiftKey);
        space.selected?.focus({preventScroll:true});
        return;
      }
      if (event.altKey && !event.ctrlKey && !event.metaKey && /^Digit[123]$/.test(event.code)) {
        event.preventDefault();
        const index = Number(event.code.slice(-1)) - 1;
        if (event.shiftKey) transfer(space.selected,index,"keyboard");
        else switchTo(index,"keyboard");
        (space.selected ?? destinations[spaces.indexOf(space)]).focus({preventScroll:true});
        return;
      }
      if (event.metaKey && event.code === "Comma" && !menu.hidden) {
        event.preventDefault();
        menu.querySelector<HTMLButtonElement>('[data-command="settings"]')!.click();
        return;
      }
      if (event.altKey && !event.ctrlKey && !event.metaKey && event.code === "KeyZ") {
        event.preventDefault();
        menu.querySelector<HTMLButtonElement>('[data-toggle="tiling"]')!.click();
        return;
      }
      if (!menu.hidden || !preferences.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target === apps[0] && ["[","]"].includes(event.key)) {
        const active = [...photos].findIndex(item => item.classList.contains("chosen"));
        choosePhoto(photos[(active + (event.key === "]" ? 1 : -1) + photos.length) % photos.length]);
        return;
      }
      if (event.key === "Delete" && apps.includes(event.target as HTMLButtonElement)) {
        event.preventDefault();
        closeWindow(space.selected, "keyboard");
        (space.selected ?? destinations[spaces.indexOf(space)]).focus({preventScroll:true});
        return;
      }
      if (event.key === "Escape" && space.zoom) {
        space.zoom = false;
        render();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1, event.shiftKey);
        if (apps.includes(event.target as HTMLButtonElement)) space.selected?.focus({preventScroll:true});
      }
    };

    apps.forEach(app => {
      app.onclick = event => {
        if (!space.order.includes(app)) return;
        const target = event.target as HTMLElement;
        if (target.dataset.light === "zoom") space.zoom = !space.zoom;
        else if (target.dataset.light) return closeWindow(app);
        if (target.matches(".strip img")) choosePhoto(target as HTMLImageElement);
        if (target.matches(".note span")) target.classList.toggle("done");
        space.selected = app;
        render();
      };
      app.onpointerdown = start => {
        if (start.button !== 0 || !start.isPrimary) return;
        if ((start.target as Element).closest("[data-light], .strip, .note span")) return;
        app.setPointerCapture(start.pointerId);
        let drop = -1;
        const trackDestination = (event:PointerEvent) => {
          const hit = document.elementFromPoint(event.clientX,event.clientY);
          drop = destinations.findIndex((button,i) => spaces[i] !== space && button.contains(hit));
          destinations.forEach((button,i) => button.classList.toggle("drop",i === drop));
          return hit;
        };
        const clearDrop = () => destinations.forEach(button => button.classList.remove("drop"));
        if (!space.zoom && (!tiling || space.mode.dataset.mode === "floating")) {
          const i = space.order.indexOf(app);
          const [x,y,w,h] = space.frames[i];
          const bounds = stage.getBoundingClientRect();
          space.selected = app;
          render();
          app.classList.add("moving");
          app.onpointermove = event => {
            trackDestination(event);
            if (drop >= 0) return;
            const left = Math.max(0,Math.min(100-w,x+100*(event.clientX-start.clientX)/bounds.width));
            const top = Math.max(0,Math.min(100-h,y+100*(event.clientY-start.clientY)/bounds.height));
            space.frames[i] = [left,top,w,h];
            app.style.setProperty("--x",String(left));
            app.style.setProperty("--y",String(top));
          };
          app.onpointerup = () => {
            if (drop >= 0) transfer(app,drop,"drag");
            else if (space.frames[i][0] !== x || space.frames[i][1] !== y) {
              report("demo_window_move", { action: "float", method: "drag" });
            }
          };
          app.onlostpointercapture = () => {
            clearDrop();
            app.onpointerup = null;
            app.classList.remove("moving");
            app.onpointermove = null;
            renderChrome();
          };
          return;
        }
        let target: HTMLButtonElement | undefined;
        const bounds = stage.getBoundingClientRect();
        app.onpointermove = event => {
          if (Math.hypot(event.clientX-start.clientX, event.clientY-start.clientY) < 5) return;
          app.classList.add("dragging");
          target?.classList.remove("target");
          const hit = trackDestination(event);
          target = apps.find(other => other !== app && other.contains(hit));
          target?.classList.add("target");
          hint.classList.add("tracking");
          hintText.textContent = drop >= 0 ? `Move to ${spaces[drop].name}` : target ? `Swap with ${target.dataset.app}` : app.dataset.app!;
          hint.hidden = false;
          const half = hint.offsetWidth / 2;
          hint.style.left = Math.max(half,Math.min(bounds.width-half,event.clientX-bounds.left)) + "px";
          hint.style.top = Math.max(hint.offsetHeight+18,event.clientY-bounds.top) + "px";
        };
        app.onpointerup = () => {
          if (drop >= 0) return transfer(app,drop,"drag");
          if (target) {
            space.selected = app;
            move(space.order.indexOf(target) - space.order.indexOf(app), true, "drag");
          }
        };
        app.onlostpointercapture = () => {
          clearDrop();
          hint.hidden = true;
          app.classList.remove("dragging");
          target?.classList.remove("target");
          app.onpointermove = app.onpointerup = null;
        };
      };
    });
  }
}
customElements.define("rift-desktop", RiftDesktop);
