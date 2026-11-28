(() => {
  "use strict";

  const GITHUB_USER = "kylin-atom12";

  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const toastEl = document.getElementById("toast");
  const yearEl = document.getElementById("current-year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Header scroll state & active section tracking
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-desktop .nav-link"));

  const updateScrollState = () => {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }

    const offset = window.scrollY + 140;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let activeId = "";

    if (atBottom && sections.length > 0) {
      activeId = sections[sections.length - 1].id;
    } else {
      for (const sec of sections) {
        if (offset >= sec.offsetTop) {
          activeId = sec.id;
        }
      }
    }

    for (const link of navLinks) {
      const target = link.getAttribute("href")?.slice(1);
      link.classList.toggle("is-active", target === activeId);
    }
  };

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  // Mobile navigation toggle
  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileNav.hidden = isOpen;
    });

    mobileNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
  }

  // Scroll reveal observer (also reveals elements above or inside viewport on jump/scroll)
  const revealNodes = Array.from(document.querySelectorAll(".reveal"));
  const revealPassedNodes = () => {
    const viewportBottom = window.innerHeight - 20;
    for (const node of revealNodes) {
      if (!node.classList.contains("is-visible")) {
        const rect = node.getBoundingClientRect();
        if (rect.top <= viewportBottom) {
          node.classList.add("is-visible");
        }
      }
    }
  };

  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
    );

    revealNodes.forEach((node) => observer.observe(node));
    window.addEventListener("scroll", revealPassedNodes, { passive: true });
    window.addEventListener("hashchange", revealPassedNodes);
    revealPassedNodes();
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }

  // Spotlight hover effect on cards
  const spotlightCards = document.querySelectorAll(".spotlight-card");
  spotlightCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });
  });

  // Project category filter
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";

      filterBtns.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // Copy-to-clipboard with toast notification
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  };

  document.querySelectorAll("[data-copy]").forEach((trigger) => {
    trigger.addEventListener("click", async () => {
      const text = trigger.getAttribute("data-copy");
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied: ${text}`);
      } catch {
        showToast(`Copy manually: ${text}`);
      }
    });
  });

  // Fetch public GitHub repositories dynamically with graceful fallback
  const loadGitHubRepos = async () => {
    const noteEl = document.getElementById("github-feed-note");
    const gridEl = document.getElementById("github-repos-grid");
    const badgeEl = document.getElementById("gh-status-badge");

    if (!noteEl || !gridEl) return;

    try {
      const res = await fetch(
        `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=6`,
        { headers: { Accept: "application/vnd.github+json" } }
      );

      if (!res.ok) {
        throw new Error(`GitHub API ${res.status}`);
      }

      const repos = await res.json();
      const visibleRepos = Array.isArray(repos)
        ? repos.filter((repo) => !repo.fork).slice(0, 6)
        : [];

      if (visibleRepos.length === 0) {
        noteEl.innerHTML = `Connected to <code>@${GITHUB_USER}</code> — push public repositories on GitHub and they will appear here automatically.`;
        return;
      }

      noteEl.innerHTML = `Showing ${visibleRepos.length} recent public ${visibleRepos.length === 1 ? "repository" : "repositories"} from <code>@${GITHUB_USER}</code>.`;
      gridEl.hidden = false;

      const fragment = document.createDocumentFragment();
      visibleRepos.forEach((repo) => {
        const card = document.createElement("a");
        card.className = "repo-mini";
        card.href = repo.html_url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";

        const name = document.createElement("div");
        name.className = "repo-mini-name";
        name.textContent = repo.name;

        const desc = document.createElement("p");
        desc.className = "repo-mini-desc";
        desc.textContent = repo.description || "Public repository on GitHub.";

        const meta = document.createElement("div");
        meta.className = "repo-mini-meta";
        const lang = repo.language || "Code";
        const stars = Number(repo.stargazers_count || 0);
        meta.textContent = `${lang} · ★ ${stars}`;

        card.append(name, desc, meta);
        fragment.appendChild(card);
      });

      gridEl.replaceChildren(fragment);
      if (badgeEl) {
        badgeEl.textContent = `${visibleRepos.length} repos live`;
      }
    } catch {
      noteEl.innerHTML = `GitHub profile <code>@${GITHUB_USER}</code> linked — live repository feed loads automatically when online.`;
      if (badgeEl) {
        badgeEl.textContent = "Linked";
      }
    }
  };

  loadGitHubRepos();
})();
