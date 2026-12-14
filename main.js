(() => {
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");

  // Mobile navigation toggle
  if (navToggle && header) {
    navToggle.addEventListener("click", () => {
      const isOpen = header.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && header.classList.contains("is-open")) {
        header.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  // Active navigation highlighting & homepage scroll-spy
  const navLinks = Array.from(document.querySelectorAll(".site-nav a:not(.nav-cv)"));
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  const isHome = currentPath === "" || currentPath === "index.html";

  const closeMenu = () => {
    if (header?.classList.contains("is-open")) {
      header.classList.remove("is-open");
      navToggle?.setAttribute("aria-expanded", "false");
    }
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
    const href = link.getAttribute("href") || "";
    const [path] = href.split("#");
    if (!isHome && path === currentPath) {
      link.classList.add("is-active");
    }
  });

  if (isHome) {
    const hashLinks = navLinks.filter((link) => {
      const [path, hash] = (link.getAttribute("href") || "").split("#");
      return Boolean(hash) && (path === "" || path === "index.html");
    });

    const sections = hashLinks
      .map((link) => {
        const [, hash] = (link.getAttribute("href") || "").split("#");
        const section = hash ? document.getElementById(hash) : null;
        return section ? { hash, section } : null;
      })
      .filter(Boolean);

    if (sections.length > 0) {
      const setActive = (activeHash) => {
        hashLinks.forEach((link) => {
          const [, hash] = (link.getAttribute("href") || "").split("#");
          link.classList.toggle("is-active", hash === activeHash);
        });
      };

      const updateScrollSpy = () => {
        const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;
        if (nearBottom) {
          setActive(sections[sections.length - 1].hash);
          return;
        }
        const offset = 140;
        let current = sections[0].hash;
        for (const { hash, section } of sections) {
          if (section.getBoundingClientRect().top <= offset) {
            current = hash;
          }
        }
        setActive(current);
      };

      window.addEventListener("scroll", updateScrollSpy, { passive: true });
      updateScrollSpy();
    }
  }

  // Publications filter & search
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const filterItems = Array.from(document.querySelectorAll("[data-filter-item]"));
  const filterStatus = document.querySelector("[data-filter-status]");
  const searchInput = document.querySelector("[data-pub-search]");
  const emptyState = document.querySelector("[data-empty-state]");

  if (filterButtons.length > 0 && filterItems.length > 0) {
    let activeFilter = "all";
    let searchQuery = "";

    const updateList = () => {
      let visibleCount = 0;
      const query = searchQuery.trim().toLowerCase();

      filterItems.forEach((item) => {
        const tags = (item.dataset.tags || "").toLowerCase().split(/\s+/).filter(Boolean);
        const matchesFilter = activeFilter === "all" || tags.includes(activeFilter);
        const matchesQuery = !query || item.textContent.toLowerCase().includes(query);
        const isVisible = matchesFilter && matchesQuery;
        item.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }

      if (filterStatus) {
        const activeBtn = filterButtons.find((btn) => btn.dataset.filter === activeFilter);
        if (query) {
          const scope = activeFilter === "all" ? "all publications" : `${activeBtn?.textContent || activeFilter} publications`;
          filterStatus.textContent = `Showing ${visibleCount} result${visibleCount === 1 ? "" : "s"} in ${scope} matching “${searchQuery.trim()}”.`;
        } else {
          filterStatus.textContent =
            activeFilter === "all"
              ? `Showing all ${visibleCount} publications.`
              : `Showing ${visibleCount} ${activeBtn?.textContent || activeFilter} publication${visibleCount === 1 ? "" : "s"}.`;
        }
      }
    };

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter || "all";
        filterButtons.forEach((btn) => {
          const selected = btn.dataset.filter === activeFilter;
          btn.classList.toggle("is-selected", selected);
          btn.setAttribute("aria-pressed", String(selected));
        });
        updateList();
      });
    });

    searchInput?.addEventListener("input", (event) => {
      searchQuery = event.target.value || "";
      updateList();
    });

    updateList();
  }

  // Copy email button
  const copyBtn = document.querySelector("[data-copy-email]");
  if (copyBtn) {
    const email = copyBtn.getAttribute("data-copy-email");
    const label = copyBtn.querySelector("span") || copyBtn;
    const originalText = label.textContent || "Copy";

    copyBtn.addEventListener("click", async () => {
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        label.textContent = "Copied";
        setTimeout(() => {
          label.textContent = originalText;
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // Dynamic footer year
  const year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = year;
  });
})();
