// shared header + footer + background (so every page stays tiny)
(function () {
  const here = location.pathname.split("/").pop() || "index.html";
  const isHome = here === "index.html";
  // on the home page Home/Services/Portfolio scroll to their section; elsewhere they open the page
  const L = isHome
    ? [["#home", "Home"], ["#services", "Services"], ["#portfolio", "Portfolio"], ["about.html", "About"], ["dashboard.html", "Dashboard"], ["contact.html", "Contact"]]
    : [["index.html", "Home"], ["services.html", "Services"], ["index.html#portfolio", "Portfolio"], ["about.html", "About"], ["dashboard.html", "Dashboard"], ["contact.html", "Contact"]];
  document.body.insertAdjacentHTML("afterbegin", `
  <canvas id="bg"></canvas><div class="orb o1"></div><div class="orb o2"></div>
  <header class="nav">
    <a class="brand" href="index.html"><span class="kk">KK</span><span>Koshal Kumar</span></a>
    <nav id="menu">${L.map(([h, t]) => `<a href="${h}" class="${h === here || (isHome && h === "#home") ? "active" : ""}">${t}</a>`).join("")}</nav>
    <div class="nav-r">
      <button class="theme" id="theme" aria-label="Toggle theme"><i class="ti ti-sun"></i></button>
      <a class="btn sm" href="contact.html">Get a Free Quote <i class="ti ti-arrow-right"></i></a>
      <button class="burger" aria-label="Menu" onclick="document.body.classList.toggle('open')"><i class="ti ti-menu-2"></i></button>
    </div>
  </header>`);
  document.body.insertAdjacentHTML("beforeend", "<footer><p>© 2026 Koshal Kumar · Web. Apps. AI. Data.</p></footer>");

  // scroll-spy: move the blue line to the section you are looking at (home page only)
  if (isHome) {
    const hero = document.querySelector(".hero"); if (hero) hero.id = "home";
    const ids = ["home", "services", "portfolio"];
    ids.forEach(id => { const e = document.getElementById(id); if (e) e.style.scrollMarginTop = "80px"; });
    const links = [...document.querySelectorAll("#menu a")];
    const spy = () => {
      const y = innerHeight * 0.35; let cur = "#home";
      ids.forEach(id => { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top <= y) cur = "#" + id; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = "#portfolio";
      links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === cur));
    };
    addEventListener("scroll", spy, {passive: true}); addEventListener("resize", spy); addEventListener("load", spy); spy();
  }
})();