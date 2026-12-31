import { settle, travel as traveling } from "./motion";
import { setupTour } from "./tour";
import { setupGuide } from "./guide";
import { bounce, magnify, pour } from "./dock";
import { hang, wallpapers } from "./wallpaper";
import { surprise, track } from "../../analytics";

class RiftDesktop extends HTMLElement {
  connectedCallback() {
    let started = false;
    let layoutChosen = false;
    let lastChapter = -1;
    let workspaceChosen = false;
    let refreshTour = () => {};
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const startDemo = (first: string) => {
      if (started) return;
      started = true;
      guide.stop();
      this.dataset.interacted = "";
      void track("demo_start", { source: "homepage", first, feature: this.dataset.feature ?? "Tiling" });
    };
    this.addEventListener("click", event => {
      if (!(event.target as Element).closest(".tour,.features") && (event.target as Element).closest("button, .window, select")) startDemo("click");
    });
    const report = (name: string, data: Record<string, string | boolean>) => {
      if (name === "layout_select" || name === "demo_command" || name === "demo_setting") layoutChosen = true;
      if (name === "demo_workspace_switch" || data.action === "transfer") workspaceChosen = true;
      startDemo(String(data.action ?? data.panel ?? name));
      void track(name, {
        feature: this.dataset.feature ?? "Tiling", workspace: space.name, windows: space.order.length,
        current_layout: tiling ? space.mode.dataset.mode! : "untiled", ...data,
      });
    };
    this.querySelector("#demo-keys")!.addEventListener("beforetoggle", event => {
      if ((event as ToggleEvent).newState === "open") report("demo_open", { panel: "shortcuts" });
    });
    const modes = [...this.querySelectorAll<HTMLButtonElement>(".choices [data-mode]")];
    const layoutDetails = this.querySelectorAll(".layout-description p");
    const descriptions = this.querySelectorAll<HTMLElement>(".description");
    const apps = [...this.querySelectorAll<HTMLButtonElement>(".window")];
    const reset = this.querySelector<HTMLButtonElement>(".reset")!;
    const current = this.querySelector(".current")!;
    const status = this.querySelector('.sr-only[role="status"]')!;
    const menu = this.querySelector<HTMLElement>(".popover")!;
    const opener = this.querySelector<HTMLButtonElement>(".rift-status")!;
    const panels = menu.querySelectorAll<HTMLButtonElement>("[data-panel]");
    const lists = menu.querySelectorAll<HTMLElement>("[data-list]");
    const line = this.querySelector<HTMLElement>(".stackline")!;
    const tabs = line.querySelectorAll<HTMLButtonElement>("[data-tab]");
    const controls = this.querySelectorAll<HTMLButtonElement>("[data-space],[data-layout],[data-toggle]");
    const dock = this.querySelector<HTMLElement>(".dock")!;
    const previews = this.querySelectorAll<SVGElement>(".miniature");
    const choices = [...this.querySelectorAll<HTMLButtonElement>("[data-workspace]")];
    const untiled = this.querySelector<HTMLElement>(".untiled")!;
    const stage = this.querySelector<HTMLElement>(".stage")!;
    const hint = this.querySelector<HTMLElement>(".drag-hint")!;
    const hintText = hint.querySelector("span")!;
    // Safari leaves focus on the page after clicking a button. Keep the
    // next shortcut within the demo without listening for keys globally.
    this.addEventListener("click",event => {
      const button = (event.target as Element).closest("button");
      if (button && event.detail && document.activeElement !== button)
        button.focus({preventScroll:true});
    },{capture:true});
    const dropTargets = [...this.querySelectorAll<HTMLButtonElement>(".drop-strip button")];
    const send = this.querySelector<HTMLSelectElement>(".send select")!;
    const sending = this.querySelector<HTMLElement>(".send strong")!;
    const empty = this.querySelector<HTMLElement>(".empty-space")!;
    const launchers = [...dock.querySelectorAll<HTMLButtonElement>("[data-launch]")];
    // Each app represents one window. The Dock follows its owner across workspaces.
    const newSpaces = () => [
      {indices:[0,1,2], layout:0},
      {indices:[3,4,5], layout:3},
      {indices:[6,7,8], layout:2},
    ].map(({indices,layout},index) => ({
      name: dropTargets[index].dataset.name!,
      order: indices.map(i => apps[i]),
      frames: [[2,4,56,72],[35,8,60,57],[9,40,42,55],[55,36,41,61],
               [11,9,51,69],[41,19,55,75],[22,30,60,64],[37,7,52,76],
               [6,12,54,70],[30,26,62,68],[48,10,46,64]],
      selected: apps[indices[0]], mode: modes[layout], pairIndex: 2, zoom: false,
      // Where the column and the row divide, once someone moves them.
      split: {} as { x?: number; y?: number },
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
    function transfer(app: HTMLButtonElement, index: number, method: string, source = space) {
      const destination = spaces[index];
      if (destination === source || !source.order.includes(app)) return;
      report("demo_window_move", { action: "transfer", method, destination_layout: destination.mode.dataset.mode!, from: source.name, to: destination.name });
      removeWindow(source,app);
      destination.order.push(app);
      destination.selected = app;
      destination.zoom = false;
      render();
      notify(`${app.dataset.app} moved to ${destination.name}`);
      if (document.activeElement === document.body) opener.focus({preventScroll:true});
    }
    // Slide the two desktops as a pair, leaving the menu bar and Dock in place.
    let outgoing: { node: HTMLElement; space: Workspace } | undefined;
    function transitionTo(next: Workspace, animate: boolean, guided = false) {
      const direction = Math.sign(spaces.indexOf(next)-spaces.indexOf(space));
      if (!direction) {
        space = next;
        return render();
      }
      const where = (node: HTMLElement) => {
        const {transform,opacity} = getComputedStyle(node);
        return {transform,opacity};
      };
      // Read everything, then change everything, then animate. Mixing them lays the windows out twice.
      const running = stage.getAnimations();
      const moves = animate && !reduced.matches;
      // A switch can start before the last one ends, so both desktops leave from wherever they are.
      const from = moves && where(stage);
      const back = moves && outgoing?.space === next ? where(outgoing.node) : undefined;
      const timing = moves ? guided ? traveling(680) : settle() : 0;
      if (back || !moves) {
        outgoing?.node.remove();
        outgoing = undefined;
      }
      running.forEach(animation => animation.cancel());
      if (!from) {
        space = next;
        return render();
      }
      const old = stage.cloneNode() as HTMLElement;
      old.append(...[...stage.children].filter(child => !(child as HTMLElement).hidden).map(child => child.cloneNode(true)));
      old.inert = true;
      old.style.visibility = "visible";
      old.setAttribute("aria-hidden","true");
      old.style.pointerEvents = "none";
      // A scrolling row runs past its desktop. Clip both so neither covers the other.
      const clipPath = "inset(-10% -1.2%)";
      old.style.clipPath = clipPath;
      stage.after(old);
      const leaving = outgoing = {node:old,space};
      space = next;
      render();
      old.animate([from,{transform:`translateX(${-direction*104}%) scale(.965)`,opacity:.7}],timing).onfinish = () => {
        old.remove();
        if (outgoing === leaving) outgoing = undefined;
      };
      stage.animate([
        {clipPath,...(back ?? {transform:`translateX(${direction*104}%) scale(.965)`,opacity:.7})},
        {clipPath,transform:"none",opacity:1},
      ],timing);
    }
    /** Presses the shortcut drawn beside a workspace. */
    function tap(index: number, delay = 0) {
      if (reduced.matches) return;
      choices[index].querySelectorAll("kbd i").forEach((key,i) => key.animate(
        [{translate:"0 0"},{translate:"0 2px",borderBottomWidth:"0",marginBottom:"2px",color:"var(--apple-link)",offset:.4},{translate:"0 0"}],
        {duration:520,delay:delay + i * 90,easing:"ease-out"}));
    }
    function switchTo(index: number, method: string) {
      if (method === "keyboard") tap(index);
      if (space !== spaces[index]) {
        report("demo_workspace_switch", { method, from: space.name, to: spaces[index].name });
      }
      const hadWindowFocus = stage.contains(document.activeElement);
      preferences.hidden = notice.hidden = true;
      transitionTo(spaces[index],true);
      if (hadWindowFocus) (space.selected ?? opener).focus({preventScroll:true});
    }
    // A horizontal trackpad gesture switches once, including its inertial tail.
    let lastWheel = 0, travel = 0, switched = false;
    stage.addEventListener("wheel", event => {
      if (event.ctrlKey || !running || Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.6) return;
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
      this.querySelector<HTMLElement>("#demo-keys")!.hidePopover();
      (space.selected ?? opener).focus({preventScroll:true});
    };
    let tiling = true;
    let showTabs = true;


    const finder = this.querySelector<HTMLElement>(".finder")!;
    const locations = finder.querySelectorAll<HTMLButtonElement>("[data-location]");
    const folders = [...finder.querySelectorAll<HTMLElement>(".folder:not(.opened)")];
    const opened = finder.querySelector<HTMLElement>(".opened")!;
    let lastLocation = 0;
    function openFinder(index: number) {
      if (finder.hidden) report("demo_open", { panel: "finder" });
      closeMenu();
      lastLocation = index;
      finder.hidden = false;
      opened.hidden = true;
      current.textContent = "Finder";
      finder.querySelector("strong")!.textContent = locations[index].textContent;
      locations.forEach((button,i) => {
        button.setAttribute("aria-pressed", String(index === i));
        folders[i].hidden = index !== i;
      });
    }
    // The first click selects a folder and the second opens it, so a double-click works too.
    finder.querySelector<HTMLElement>(".files")!.onclick = event => {
      const folder = (event.target as Element).closest<HTMLButtonElement>("button");
      const picked = folder?.getAttribute("aria-pressed") === "true";
      finder.querySelectorAll(".files button").forEach(other => other.setAttribute("aria-pressed",String(other === folder)));
      if (!folder || !picked) return;
      const inside = folder.dataset.inside?.split(",") ?? [];
      finder.querySelector("strong")!.textContent = folder.textContent!.trim();
      folders.forEach(other => other.hidden = true);
      opened.hidden = false;
      opened.replaceChildren(...inside.map(name => {
        const item = document.createElement("button"), label = document.createElement("span");
        label.textContent = name;
        item.append(finder.querySelector("img")!.cloneNode(),label);
        return item;
      }));
      if (!inside.length) opened.append(Object.assign(document.createElement("small"),{textContent:"This folder is empty"}));
    };
    const finderButton = dock.querySelector<HTMLButtonElement>(".show-finder")!;
    finderButton.onclick = () => openFinder(lastLocation);
    dock.querySelector<HTMLButtonElement>(".trash")!.onclick = () => openFinder(3);
    locations.forEach((button,i) => button.onclick = () => openFinder(i));
    finder.querySelector<HTMLButtonElement>(".dismiss")!.onclick = () => {
      render();
      finderButton.focus({preventScroll:true});
    };
    const preferences = this.querySelector<HTMLElement>(".preferences")!;
    const settingsLayout = preferences.querySelector("select")!;
    dock.querySelector<HTMLButtonElement>(".open-settings")!.onclick = () => {
      menu.querySelector<HTMLButtonElement>('[data-command="settings"]')!.click();
    };
    settingsLayout.onchange = () => {
      selectLayout(modes[settingsLayout.selectedIndex], "settings");
      render();
    };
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
    // The app's own menus, filled in when they open.
    const appMenu = this.querySelector<HTMLElement>(".app-menu")!;
    const titles = [...this.querySelectorAll<HTMLButtonElement>("[data-menu]")];
    const asleep = this.querySelector<HTMLButtonElement>(".asleep")!;
    const macbook = this.querySelector<HTMLElement>(".macbook")!;
    const about = this.querySelector<HTMLElement>(".about")!;
    let starting = 0;
    function darken(name: "sleeping" | "starting") {
      clearTimeout(starting);
      asleep.hidden = false;
      macbook.classList.add(name);
      if (!reduced.matches) asleep.animate([{opacity:0},{opacity:1}],400);
      asleep.focus({preventScroll:true});
    }
    function wake() {
      clearTimeout(starting);
      if (macbook.classList.contains("starting")) reset.click();
      macbook.classList.remove("sleeping","starting");
      const lift = !reduced.matches && asleep.animate([{opacity:1},{opacity:0}],360);
      if (lift) lift.onfinish = () => { asleep.hidden = !macbook.matches(".sleeping,.starting"); };
      else asleep.hidden = true;
      titles[0].focus({preventScroll:true});
    }
    asleep.onclick = wake;
    function closeAbout() {
      about.hidden = true;
      titles[0].focus({preventScroll:true});
    }
    about.querySelector("button")!.onclick = closeAbout;
    type Item = [label: string, run: () => void, detail?: string, checked?: boolean];
    function menuItems(name: string): (Item | null)[] {
      const app = space.selected, inFinder = !finder.hidden || !app;
      const close: Item = ["Close Window",() => inFinder ? render() : closeWindow(app,"menu"),"⌘W"];
      if (name === "apple") return [
        ["About This Mac",() => {
          surprise("about");
          about.hidden = false;
          about.querySelector("button")!.focus({preventScroll:true});
        }],
        null,
        ["Sleep",() => { surprise("sleep"); darken("sleeping"); }],
        ["Restart…",() => {
          surprise("restart");
          if (reduced.matches) return reset.click();
          darken("starting");
          starting = window.setTimeout(wake,2300);
        }],
      ];
      if (name === "app") return inFinder ? [["Empty Trash",() => notify("The Trash is empty")]]
        : [[`Quit ${app.dataset.app}`,() => closeWindow(app,"menu"),"⌘Q"]];
      if (name === "file") return [["New Finder Window",() => openFinder(lastLocation)],close];
      return [
        ...(inFinder ? [] : [["Minimize",() => minimize(app),"⌘M"] as Item, [space.zoom ? "Exit Zoom" : "Zoom",() => { space.zoom = !space.zoom; render(); }] as Item,
          ...spaces.flatMap((other,i): Item[] => other === space ? [] : [[`Move to ${other.name}`,() => transfer(app,i,"menu"),`⌥⇧${i+1}`]]), null]),
        ...space.order.map((other): Item => [other.dataset.app!,() => { space.selected = other; render(); },"",!inFinder && other === app]),
      ];
    }
    function showMenu(items: (Item | null)[]) {
      closeMenu();
      preferences.hidden = true;
      appMenu.replaceChildren(...items.map(item => {
        if (!item) return document.createElement("hr");
        const [label,run,detail,checked] = item;
        const button = document.createElement("button");
        button.append(label);
        if (detail) button.append(Object.assign(document.createElement("span"),{textContent:detail}));
        if (checked !== undefined) button.setAttribute("aria-pressed",String(checked));
        button.onclick = () => { closeMenu(); run(); };
        return button;
      }));
      appMenu.style.top = "";
      appMenu.hidden = false;
    }
    function openAppMenu(title: HTMLButtonElement) {
      showMenu(menuItems(title.dataset.menu!));
      appMenu.style.left = title.offsetLeft + "px";
      title.setAttribute("aria-expanded","true");
    }
    // The menus behind a right click, on the Dock and on the wallpaper.
    const desktop = this.querySelector<HTMLElement>(".desktop")!;
    function dockItems(button: HTMLButtonElement): (Item | null)[] {
      const app = apps[Number(button.dataset.launch ?? NaN)];
      if (button.matches(".trash")) return [["Open",() => openFinder(3)],["Empty Trash",() => notify("The Trash is empty")]];
      if (!app) return [["Open",() => button.click()]];
      const index = apps.indexOf(app), owner = spaces.find(other => other.order.includes(app));
      if (!owner) return [["Open",() => openApp(index,"dock_menu")]];
      return [
        [tabs[index].querySelector("span")!.textContent!,() => openApp(index,"dock_menu"),"",owner === space && space.selected === app],
        null,
        ...spaces.map((other,i): Item => [other.name,() => transfer(app,i,"dock_menu",owner),"",other === owner]),
        null,
        ["Quit",() => {
          if (owner === space) return closeWindow(app,"dock_menu");
          report("demo_window", { action: "close", method: "dock_menu" });
          removeWindow(owner,app);
          render();
        }],
      ];
    }
    const bare = (target: EventTarget | null) => target === desktop || target === stage || target === empty;
    desktop.addEventListener("contextmenu",event => {
      const target = event.target as HTMLElement, button = target.closest<HTMLButtonElement>(".dock button");
      if (!button && !bare(target) && !target.matches(".divider")) return;
      event.preventDefault();
      startDemo("context_menu");
      const frame = desktop.getBoundingClientRect(), ratio = desktop.offsetWidth/frame.width;
      if (button) showMenu(dockItems(button));
      else showMenu([
        ...(space.order.length ? [[stage.matches(".revealed") ? "Show Windows" : "Show Desktop",reveal] as Item,null] : []),
        ...wallpapers.map(({name},i): Item => [name,() => { wallpaper = i; surprise("wallpaper"); void hang(desktop,macbook,i); },"",i === wallpaper]),
      ]);
      const box = button?.getBoundingClientRect(), width = appMenu.offsetWidth, height = appMenu.offsetHeight;
      const x = (box ? box.left+box.width/2-frame.left : event.clientX-frame.left)*ratio - (box ? width/2 : 0);
      const y = box ? dock.offsetTop-height-desktop.offsetWidth*.028 : (event.clientY-frame.top)*ratio;
      appMenu.style.left = Math.max(6,Math.min(x,desktop.clientWidth-width-6)) + "px";
      appMenu.style.top = Math.max(6,Math.min(y,desktop.clientHeight-height-6)) + "px";
    });
    let wallpaper = 0;
    // Clicking the wallpaper moves the windows aside, as it does in Sonoma. Any change brings them back.
    function reveal() {
      if (stage.matches(".revealed")) return render();
      stage.classList.add("revealed");
      surprise("show_desktop");
      space.order.forEach((app,i) => {
        const [x,,w] = rectangle(i), middle = x+w/2;
        // In hundredths of the desktop, which leaves an edge of each window showing.
        const left = -(x+w)*.988+1.1, right = 97.75-x*.988;
        app.style.translate = `${middle < 50 || (middle === 50 && i%2) ? Math.min(0,left) : Math.max(0,right)}cqw`;
      });
    }
    let pressed = false;
    this.addEventListener("pointerdown",event => {
      // The first click outside a menu or a panel only closes it.
      pressed = event.button === 0 && !event.ctrlKey && bare(event.target) && [menu,appMenu,preferences,about,finder].every(panel => panel.hidden);
    },{capture:true});
    desktop.addEventListener("click",event => {
      if (!pressed || !bare(event.target) || !space.order.length) return;
      startDemo("desktop");
      reveal();
    });
    titles.forEach(title => {
      title.onclick = event => {
        if (title.getAttribute("aria-expanded") === "true") return closeMenu();
        startDemo("menu");
        openAppMenu(title);
        if (!event.detail) appMenu.querySelector("button")?.focus({preventScroll:true});
      };
      // Once one menu is open, moving along the bar opens the others.
      title.onpointerenter = event => {
        if (event.pointerType === "mouse" && titles.some(other => other.getAttribute("aria-expanded") === "true")) openAppMenu(title);
      };
    });
    const menuKeys = (event: KeyboardEvent) => {
      if (appMenu.hidden) return;
      const step = {ArrowDown:1,ArrowUp:-1}[event.key];
      if (event.key === "Escape") {
        const title = titles.find(button => button.getAttribute("aria-expanded") === "true");
        closeMenu();
        title?.focus({preventScroll:true});
      } else if (step) {
        const items = [...appMenu.querySelectorAll("button")];
        items[(items.indexOf(document.activeElement as HTMLButtonElement)+step+items.length)%items.length].focus({preventScroll:true});
      } else return;
      event.preventDefault();
      event.stopPropagation();
    };
    for (const part of [appMenu, ...titles]) part.onkeydown = menuKeys;
    function closeMenu() {
      about.hidden = appMenu.hidden = true;
      titles.forEach(title => title.setAttribute("aria-expanded","false"));
      menu.hidden = true;
      opener.setAttribute("aria-expanded", "false");
      openPanel();
    }
    let running = true;
    opener.onclick = () => {
      if (!menu.hidden) return closeMenu();
      closeMenu();
      preferences.hidden = true;
      report("demo_open", { panel: "rift_menu" });
      menu.hidden = false;
      // Under its icon, unless that would run off the screen.
      menu.style.left = Math.max(6,Math.min(opener.offsetLeft,menu.parentElement!.clientWidth-menu.offsetWidth-6)) + "px";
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
      if (!target.closest(".popover,.rift-status,.app-menu,.about,[data-menu]")) closeMenu();
      if (!target.closest(".preferences")) preferences.hidden = true;
    });
    const snapshot = (state: typeof space) => ({...state, split:{...state.split}, order:[...state.order], frames:state.frames.map(frame => [...frame])});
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
      button.onclick = event => openApp(Number(button.dataset.launch ?? button.dataset.tab),button.dataset.launch ? "dock" : "stackline",event.shiftKey);
    });
    magnify(dock);
    function openApp(index: number, method: string, slow = false) {
        const app = apps[index];
        const owner = spaces.find(other => other.order.includes(app));
        if (owner && owner !== space) {
          owner.selected = app;
          return switchTo(spaces.indexOf(owner),method);
        }
        space.selected = app;
        if (!owner) {
          report("demo_window", { action: "reopen", method });
          space.order.push(app);
        }
        render();
        if (!owner && !dock.hidden) {
          bounce(launchers[index]);
          pour(app,launchers[index],{out:true,slow});
        }
    }
    // Hold Shift to see it in slow motion, as you can on a Mac.
    function minimize(app: HTMLButtonElement, slow = false) {
      const icon = launchers[apps.indexOf(app)];
      const leaving = app.cloneNode(true) as HTMLElement;
      leaving.setAttribute("aria-hidden","true");
      leaving.inert = true;
      leaving.classList.add("leaving");
      leaving.style.zIndex = String(apps.length + 1);
      if (!dock.hidden) stage.append(leaving);
      const animation = pour(leaving,icon,{slow});
      if (animation) animation.onfinish = () => leaving.remove();
      else leaving.remove();
      closeWindow(app,"minimize");
    }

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
        const step = slot.offsetWidth + parseFloat(getComputedStyle(line).columnGap);
        let to = from, offset = 0;
        tab.onpointermove = event => {
          const dx = event.clientX - start.clientX;
          if (Math.abs(dx) < 4 && !slot.classList.contains("lift")) return;
          slot.classList.add("lift");
          line.classList.add("sorting");
          const clamp = (x:number) => Math.max(first,Math.min(space.order.length-1,x));
          to = clamp(from + Math.round(dx / step));
          offset = (clamp(from+dx/step)-from)*step;
          slot.style.transform = `translateX(${offset}px)`;
          // The others make room as it passes.
          space.order.forEach((app,position) => {
            if (position < first || position === from) return;
            const shift = position > from && position <= to ? -1 : position < from && position >= to ? 1 : 0;
            tabs[apps.indexOf(app)].parentElement!.style.transform = shift ? `translateX(${shift*step}px)` : "";
          });
        };
        tab.onpointerup = () => {
          const dragged = slot.classList.contains("lift");
          if (from !== to) report("demo_window_move", { action: "reorder", method: "stackline" });
          space.order.splice(to,0,...space.order.splice(from,1));
          space.selected = apps[i];
          drop();
          render();
          if (!dragged) return;
          // Put the highlight under the tab before it can animate, then let both settle.
          void line.offsetWidth;
          line.classList.remove("sorting");
          const rest = offset-(to-from)*step;
          if (reduced.matches || Math.abs(rest) < 1) return;
          for (const node of [slot,line.querySelector<HTMLElement>(".thumb")!])
            node.animate([{translate:`${rest}px 0`},{translate:"0 0"}],settle());
        };
        const drop = () => {
          tabs.forEach(other => other.parentElement!.style.transform = "");
          slot.classList.remove("lift");
        };
        tab.onlostpointercapture = () => {
          drop();
          line.classList.remove("sorting");
          tab.onpointermove = tab.onpointerup = null;
        };
      };
    });
    function drawPreviews() {
      previews.forEach((svg,i) => {
        const state = spaces[i % spaces.length];
        svg.classList.toggle("active", state === space);
        // Punch a transparent outline around each miniature window, like Rift's status item.
        for (const group of ["mask g", ".tiles"]) {
          svg.querySelectorAll(group + " rect").forEach((tile,j) => {
            const [x,y,w,h] = j < state.order.length ? rectangle(j,state) : [0,0,0,0];
            const width = Math.min(100,x+w)-Math.max(0,x);
            const visible = width > 0 && (!state.zoom || state.order[j] === state.selected);
            const box = {x:2.25+Math.max(0,x)*.155,y:2.25+y*.105,width:visible ? Math.max(2,width*.155) : 0,height:h*.105};
            for (const [name,value] of Object.entries(box)) {
              if (tile.getAttribute(name) !== String(value)) tile.setAttribute(name,String(value));
            }
          });
        }
      });
    }
    // Whether a workspace shows tabs for the windows that share a place.
    const tabbed = ({mode,order,zoom} = space) => tiling && !zoom && showTabs &&
      (mode === modes[0] ? order.length >= 4 : mode === modes[4] && order.length >= 2);
    function renderChrome() {
      const {mode, order, selected} = space;
      const pair = mode === modes[0];
      if (order.indexOf(selected) >= 2) space.pairIndex = order.indexOf(selected);
      line.hidden = !tabbed();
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
        slot.classList.toggle("separator", !pair && position > 0 && position !== selectedIndex && position !== selectedIndex+1);
        tab.setAttribute("aria-pressed", String(pair ? position === space.pairIndex : apps[i] === selected));
      });
      launchers.forEach((button,i) => {
        const owner = spaces.find(other => other.order.includes(apps[i]));
        button.classList.toggle("closed", !owner);
        button.dataset.label = [apps[i].dataset.app,owner !== space && owner?.name].filter(Boolean).join(" · ");
      });
      empty.hidden = order.length !== 0;
      send.parentElement!.hidden = !order.length;
      sending.textContent = selected?.dataset.app ?? "";
      send.setAttribute("aria-label", `Move ${sending.textContent} to workspace`);
      dropTargets.forEach((button,i) => {
        send.options[i+1].disabled = button.disabled = space === spaces[i];
      });
      untiled.hidden = tiling;
      opener.hidden = !running;
      desktop.classList.toggle("quit",!running);
      desktop.classList.toggle("dockless",dock.hidden);
      choices.forEach((button,i) => {
        const here = space === spaces[i], icons = spaces[i].order.map(app => app.dataset.app!);
        button.setAttribute("aria-checked",String(here));
        button.tabIndex = here ? 0 : -1;
        button.setAttribute("aria-label",[spaces[i].name,...icons].join(", "));
        const inside = button.querySelector<HTMLElement>(".inside")!;
        if (inside.dataset.apps === icons.join()) return;
        inside.dataset.apps = icons.join();
        inside.replaceChildren(...spaces[i].order.map(app => launchers[apps.indexOf(app)].querySelector("img")!.cloneNode()));
      });
      drawPreviews();
      controls.forEach(button => {
        const {layout, space:index, toggle} = button.dataset;
        const checked = layout !== undefined ? mode === modes[Number(layout)]
          : index !== undefined ? space === spaces[Number(index)]
          : toggle === "tiling" ? tiling : toggle === "tabs" ? showTabs : !dock.hidden;
        button.setAttribute("aria-pressed", String(checked));
      });
    }
    // Where a workspace divides by default, and which of its divisions can move.
    function divisions(state = space) {
      const name = state.mode.dataset.mode!, count = state.order.length;
      if (!tiling || state.zoom || count < 2 || !["traditional","bsp","master-stack"].includes(name)) return {};
      return { x: name === "master-stack" ? 60 : 50, y: count === 3 || (count > 3 && name === "traditional") ? 50 : undefined };
    }
    // Both the desktop and menu previews use percentages before gaps.
    function rectangle(index:number, state = space) {
      const [x,y,w,h] = arranged(index,state), at = divisions(state);
      const move = (edge:number, from?:number, to = from) => from === undefined ? edge
        : edge <= from ? edge*to!/from : to!+(edge-from)*(100-to!)/(100-from);
      const left = move(x,at.x,state.split.x), top = move(y,at.y,state.split.y);
      return [left,top,move(x+w,at.x,state.split.x)-left,move(y+h,at.y,state.split.y)-top];
    }
    function arranged(index:number, state: Workspace) {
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
          if (count === 3) return [[0,0,50,50], [50,0,50,100], [0,50,50,50]][index];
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
    const dividers = [...stage.querySelectorAll<HTMLElement>(".divider")];
    function placeDividers() {
      const at = divisions();
      line.style.setProperty("--x",String(space.split.x ?? 50));
      line.style.setProperty("--y",String(space.split.y ?? 50));
      for (const divider of dividers) {
        const axis = divider.dataset.axis as "x" | "y", home = at[axis];
        divider.hidden = home === undefined;
        if (home === undefined) continue;
        const value = space.split[axis] ?? home;
        divider.style.setProperty("--at",String(value));
        divider.setAttribute("aria-valuenow",String(Math.round(value)));
        if (axis === "x") continue;
        // The divided column is on the left in BSP and on the right otherwise.
        const middle = space.split.x ?? at.x!, bsp = space.mode.dataset.mode === "bsp";
        divider.style.setProperty("--from",String(bsp ? 0 : middle));
        divider.style.setProperty("--span",String(bsp ? middle : 100-middle));
      }
    }
    function placeWindows(state = space) {
      state.order.forEach((app,i) => rectangle(i,state).forEach((value,j) => app.style.setProperty("--"+"xywh"[j],String(value))));
      if (state === space) placeDividers();
    }
    // The first layout of a window's contents is the slow part of a switch. While nothing else is
    // happening, lay out the windows of the other workspaces, one at a time.
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run,60));
    // Not one where something is playing, which would go on unseen.
    const lively = (app: HTMLElement) => app.querySelector(".beat,.air,.dots");
    let warming = 0;
    function warm() {
      clearTimeout(warming);
      warming = window.setTimeout(() => idle(() => {
        const next = spaces.flatMap(state => state.order).find(app => app.hidden && !app.matches(".warm") && !lively(app));
        if (!next) return;
        next.classList.add("warm");
        warm();
      }),150);
    }
    window.addEventListener("resize",() => {
      apps.forEach(app => app.classList.remove("warm"));
      warm();
    });
    dividers.forEach(divider => {
      const axis = divider.dataset.axis as "x" | "y";
      const low = 26, high = 74;
      divider.onpointerdown = start => {
        if (start.button || !start.isPrimary) return;
        start.stopPropagation();
        divider.setPointerCapture(start.pointerId);
        divider.classList.add("held");
        const bounds = stage.getBoundingClientRect(), from = space.split[axis] ?? divisions()[axis]!;
        const mine = space;
        let frame = 0;
        divider.onpointermove = event => {
          const moved = axis === "x" ? (event.clientX-start.clientX)/bounds.width : (event.clientY-start.clientY)/bounds.height;
          const value = from+moved*100;
          // Past the limit the gap keeps up less and less, then settles back.
          mine.split[axis] = value < low ? low-(low-value)*.18 : value > high ? high+(value-high)*.18 : value;
          stage.classList.add("resizing");
          frame ||= requestAnimationFrame(() => {
            frame = 0;
            if (mine !== space) return;
            placeWindows();
            drawPreviews();
          });
        };
        divider.onlostpointercapture = () => {
          divider.onpointermove = divider.onlostpointercapture = null;
          cancelAnimationFrame(frame);
          divider.classList.remove("held");
          stage.classList.remove("resizing");
          const value = mine.split[axis];
          if (value === undefined || value === from) return;
          mine.split[axis] = Math.max(low,Math.min(high,value));
          report("demo_window",{action:"resize",method:"drag"});
          placeWindows();
          drawPreviews();
        };
      };
      divider.ondblclick = () => {
        delete space.split[axis];
        placeWindows();
        drawPreviews();
      };
      divider.onkeydown = event => {
        const step = (axis === "x" ? {ArrowLeft:-4,ArrowRight:4} : {ArrowUp:-4,ArrowDown:4} as Record<string,number>)[event.key as "ArrowLeft"];
        if (!step || event.altKey || event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        event.stopPropagation();
        space.split[axis] = Math.max(low,Math.min(high,(space.split[axis] ?? divisions()[axis]!)+step));
        placeWindows();
        drawPreviews();
      };
    });
    function render() {
      refreshTour();
      finder.hidden = true;
      stage.classList.remove("revealed");
      apps.forEach(app => app.style.translate = "");
      closeMenu();
      renderChrome();
      const mode = tiling ? space.mode : modes[5];
      settingsLayout.selectedIndex = modes.indexOf(mode);
      modes.forEach(button => {
        button.setAttribute("aria-checked", String(button === mode));
        button.tabIndex = button === mode ? 0 : -1;
      });
      layoutDetails.forEach((detail, i) => detail.setAttribute("aria-hidden", String(modes[i] !== mode)));
      descriptions.forEach((description,i) => description.hidden = !tiling || modes[i] !== space.mode);

      apps.forEach(app => {
        app.hidden = !space.order.includes(app);
        if (!spaces.some(state => state.order.includes(app)) || (app.hidden && lively(app))) app.classList.remove("warm");
      });
      // Every workspace, so the one that comes next is already in place.
      for (const state of spaces) {
        placeWindows(state);
        state.order.forEach((app, i) => {
          const pair = tiling && state.mode === modes[0] && state.order.length >= 4 && i >= 2;
          app.inert = state.zoom ? app !== state.selected : pair && i !== state.pairIndex;
          app.toggleAttribute("data-stacked", tabbed(state) && (pair || state.mode === modes[4]));
          // In a stack the windows fan out on both sides of the selected one, nearest on top.
          app.style.zIndex = String(tiling && state.mode === modes[4] ? apps.length - Math.abs(i - state.order.indexOf(state.selected))
            : app === state.selected ? apps.length : i);
          app.setAttribute("aria-pressed", String(app === state.selected));
          app.tabIndex = app === state.selected ? 0 : -1;
        });
      }
      warm();
      if (!space.order.length) {
        current.textContent = "Finder";
        status.textContent = space.name + " is empty";
        return;
      }
      current.textContent = space.selected.dataset.app!;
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
      layoutChosen = true;
      if (space.mode !== mode || !tiling || !running || space.zoom) {
        report("layout_select", { layout: mode.dataset.mode!, method });
      }
      running = tiling = true;
      if (space.mode !== mode) space.split = {};
      space.mode = mode;
      space.zoom = false;
    }
    modes.forEach((mode, index) => {
      mode.onclick = event => {
        selectLayout(mode, event.detail ? "picker" : "keyboard");
        render();
      };
      mode.onkeydown = event => {
        if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
        const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[event.key];
        if (!offset) return;
        event.preventDefault();
        event.stopPropagation();
        const next = modes[(index + offset + modes.length) % modes.length];
        next.focus({ preventScroll: true });
        next.click();
      };
    });
    choices.forEach((button,index) => {
      button.onclick = () => switchTo(index,"picker");
      button.onkeydown = event => {
        const step = {ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[event.key];
        if (!step || event.altKey || event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        event.stopPropagation();
        const next = choices[(index+step+choices.length)%choices.length];
        next.focus({preventScroll:true});
        next.click();
      };
    });
    // Commands typed in the Ghostty window.
    this.addEventListener("rift-command",event => {
      const {verb,argument} = (event as CustomEvent).detail;
      const active = spaces.indexOf(space);
      if (verb === "set-layout") {
        const mode = modes.find(button => button.dataset.mode === argument.replace("_","-"));
        if (!mode) return;
        selectLayout(mode,"terminal");
        render();
      } else {
        const index = verb === "switch" ? Number(argument || NaN) : (active+(verb === "next" ? 1 : -1)+spaces.length)%spaces.length;
        if (!spaces[index]) return;
        switchTo(index,"terminal");
      }
      event.preventDefault();
    });
    this.addEventListener("rift-open",event => {
      const name = String((event as CustomEvent).detail).toLowerCase();
      const index = apps.findIndex(app => app.dataset.app!.toLowerCase() === name);
      if (index < 0 && name !== "finder") return;
      event.preventDefault();
      if (index < 0) openFinder(lastLocation);
      else openApp(index,"terminal");
    });
    this.addEventListener("rift-windows",event => {
      (event as CustomEvent).detail.names = spaces.flatMap(other => other.order.map(app => app.dataset.app!));
    });
    this.addEventListener("window-title",event => {
      const index = apps.findIndex(app => app.contains(event.target as Node));
      if (index >= 0) tabs[index].querySelector("span")!.textContent = (event as CustomEvent).detail;
    });
    reset.onclick = () => {
      this.querySelector<HTMLElement>("#demo-keys")!.hidePopover();
      report("demo_reset", {});
      this.dispatchEvent(new CustomEvent("rift-reset",{bubbles:true}));
      layoutChosen = workspaceChosen = false;
      started = false;
      delete this.dataset.interacted;
      lastLocation = 0;
      spaces = newSpaces();
      space = spaces[0];
      saved = spaces.map(snapshot);
      preferences.hidden = notice.hidden = true;
      running = tiling = showTabs = true;
      dock.hidden = false;
      if (wallpaper) void hang(desktop,macbook,wallpaper = 0);
      render();
    };
    render();
    // Only preview choices the visitor hasn't made. A shortcut or a manual
    // selection takes precedence over subsequent scroll-driven changes.
    let initial = true;
    const guide = setupGuide(this);
    const music = apps[2];
    function openMusic() {
      space.selected = music;
      render();
      if (!reduced.matches) music.animate([
        {opacity:0, transform:"translateY(16%) scale(.86)"},
        {opacity:1, transform:"none"},
      ],settle());
    }
    let gliding = 0;
    refreshTour = setupTour(this, (chapter,explicit) => {
      lastChapter = chapter;
      guide.stop();
      clearTimeout(gliding);
      if (!started) {
        // Preserve the same app instances so the visitor’s changes survive.
        spaces[0].order = apps.slice(0,3);
        if (chapter < 2) spaces[0].selected = apps[0];
      }
      if (!layoutChosen && !workspaceChosen) spaces[0].mode = modes[chapter === 0 ? 0 : 1];
      const arrive = () => transitionTo(workspaceChosen ? space : spaces[chapter === 2 ? 1 : 0],!initial,true);
      if (chapter === 2 && !explicit && !initial && !workspaceChosen && space !== spaces[1] && !reduced.matches) {
        // The description comes in, its shortcut is pressed, and then the desktop moves.
        tap(1,320);
        gliding = window.setTimeout(() => {
          if (!workspaceChosen) arrive();
        }, 600);
      } else arrive();
      if (initial && !reduced.matches) {
        [...space.order,line].filter(node => !node.hidden && !node.inert).forEach((node,i) => {
          node.animate([{transform:"translateY(24px) scale(.965)",opacity:0},{transform:"none",opacity:1}],
            {duration:220,delay:Math.min(60,20*i),fill:"backwards",easing:"cubic-bezier(.19,1,.22,1)"});
        });
      }
      initial = false;
      // Move along the row once, to show that it continues past the edge.
      if (chapter === 1 && !explicit && !started && !layoutChosen && !reduced.matches) {
        gliding = window.setTimeout(() => {
          if (started || layoutChosen || space !== spaces[0]) return;
          space.selected = space.order[1];
          render();
        }, 1300);
      }
    }, () => {
      if (started || space !== spaces[0] || !space.order.includes(music)) return;
      guide.run([
        { target: music.querySelector<HTMLElement>('[data-light="close"]')!, hold: 1250, result() {
          removeWindow(space,music);
          render();
          refreshTour();
        } },
        { target: launchers[2], hold: 900, bounce: true, result() {
          space.order.push(music);
          openMusic();
          refreshTour();
        } },
      ]);
    }, () => {
      guide.stop();
      startDemo("tour_action");
      const owner = spaces.find(other => other.order.includes(music));
      if (owner === space) return closeWindow(music,"tour");
      if (owner) return switchTo(spaces.indexOf(owner),"tour");
      report("demo_window",{action:"reopen",method:"tour"});
      space.zoom = false;
      space.order.push(music);
      openMusic();
    }, () => {
      const owner = spaces.find(other => other.order.includes(music));
      return owner === space ? "Close Music" : owner ? "Go to Music" : "Open Music";
    });

    this.onkeydown = event => {
      if (event.target instanceof HTMLSelectElement || ((event.target as Element).closest(".features,.try") && !event.altKey)) return;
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
      if (event.key === "Escape" && !about.hidden) return closeAbout();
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
        (space.selected ?? opener).focus({preventScroll:true});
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
      if (event.key === "Delete" && apps.includes(event.target as HTMLButtonElement)) {
        event.preventDefault();
        closeWindow(space.selected, "keyboard");
        (space.selected ?? opener).focus({preventScroll:true});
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
        if (target.dataset.light === "zoom") {
          space.zoom = !space.zoom;
          report("demo_window", { action: space.zoom ? "zoom" : "unzoom", method: "window" });
        }
        else if (target.dataset.light === "minimize") return minimize(app,event.shiftKey);
        else if (target.dataset.light) return closeWindow(app);
        space.selected = app;
        render();
      };
      app.onpointerdown = start => {
        if (start.button !== 0 || !start.isPrimary) return;
        if ((start.target as Element).closest("[data-light],[data-do]")) return;
        app.setPointerCapture(start.pointerId);
        let drop = -1;
        const trackDestination = (event:PointerEvent) => {
          this.classList.add("transferring");
          // Beneath the window being dragged.
          const hit = document.elementsFromPoint(event.clientX,event.clientY).find(element => !app.contains(element)) ?? null;
          drop = dropTargets.findIndex((button,i) => spaces[i] !== space && button.contains(hit));
          dropTargets.forEach((button,i) => button.classList.toggle("drop",i === drop));
          return hit;
        };
        const clearDrop = () => {
          this.classList.remove("transferring");
          dropTargets.forEach(button => button.classList.remove("drop"));
        };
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
          if (!app.classList.contains("dragging")) {
            startDemo("drag");
            app.classList.add("dragging");
            hint.classList.add("tracking");
            hint.hidden = false;
          }
          app.style.translate = `${event.clientX-start.clientX}px ${event.clientY-start.clientY}px`;
          const hit = trackDestination(event), over = apps.find(other => other !== app && other.contains(hit));
          // Touch the page only when something changes: a class here restyles every window.
          if (over !== target) {
            target?.classList.remove("target");
            over?.classList.add("target");
            target = over;
          }
          const says = drop >= 0 ? `Move to ${spaces[drop].name}` : target ? `Swap with ${target.dataset.app}` : app.dataset.app!;
          if (hintText.textContent !== says) hintText.textContent = says;
          const half = hint.offsetWidth / 2;
          hint.style.left = Math.max(half,Math.min(bounds.width-half,event.clientX-bounds.left)) + "px";
          hint.style.top = Math.max(hint.offsetHeight+18,event.clientY-bounds.top) + "px";
        };
        // Its new place and this offset ease together, so it travels from under the pointer.
        const release = () => {
          app.classList.remove("dragging");
          app.style.translate = "";
        };
        app.onpointerup = () => {
          release();
          if (drop >= 0) return transfer(app,drop,"drag");
          if (target) {
            space.selected = app;
            move(space.order.indexOf(target) - space.order.indexOf(app), true, "drag");
          }
        };
        app.onlostpointercapture = () => {
          clearDrop();
          hint.hidden = true;
          release();
          target?.classList.remove("target");
          app.onpointermove = app.onpointerup = null;
        };
      };
    });
  }
}
customElements.define("rift-desktop", RiftDesktop);
