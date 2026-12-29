(function () {
  "use strict";

  var STORAGE_KEY = "dewsy-theme";
  var toastTimer = null;
  var lastShareTrigger = null;

  var ICON_PATHS = {
    whatsapp:
      '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"></path>' +
      '<path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"></path>',
    heart:
      '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"></path>',
    gamepad:
      '<rect x="2" y="6" width="20" height="12" rx="4"></rect>' +
      '<path d="M6 12h4M8 10v4"></path>' +
      '<circle cx="15.5" cy="11" r="0.8" fill="currentColor" stroke="none"></circle>' +
      '<circle cx="17.5" cy="13" r="0.8" fill="currentColor" stroke="none"></circle>',
    link:
      '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>' +
      '<path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>'
  };

  var COPY_ICON =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="9" y="9" width="13" height="13" rx="2"></rect>' +
    '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>' +
    "</svg>";

  var CHECK_ICON =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M20 6 9 17l-5-5"></path>' +
    "</svg>";

  var els = {
    themeToggle: document.getElementById("theme-toggle"),
    themeToggleLabel: document.getElementById("theme-toggle-label"),
    shareTrigger: document.getElementById("share-trigger"),
    profileShareBtn: document.getElementById("profile-share-btn"),
    footerCopyBtn: document.getElementById("footer-copy-btn"),
    profileName: document.getElementById("profile-name"),
    profileHandle: document.getElementById("profile-handle"),
    profileBio: document.getElementById("profile-bio"),
    avatarImg: document.getElementById("avatar-img"),
    avatarMonogram: document.getElementById("avatar-monogram"),
    linksList: document.getElementById("links-list"),
    linksCount: document.getElementById("links-count"),
    stateLoading: document.getElementById("state-loading"),
    stateEmpty: document.getElementById("state-empty"),
    stateError: document.getElementById("state-error"),
    retryLoad: document.getElementById("retry-load"),
    shareDialog: document.getElementById("share-dialog"),
    shareClose: document.getElementById("share-close"),
    pageUrlInput: document.getElementById("page-url-input"),
    copyPageUrl: document.getElementById("copy-page-url"),
    nativeShareBtn: document.getElementById("native-share-btn"),
    dialogFeedback: document.getElementById("dialog-feedback"),
    toast: document.getElementById("toast-announcer")
  };

  function isSafeHttpUrl(rawUrl) {
    if (typeof rawUrl !== "string" || !rawUrl.trim()) return false;
    try {
      var parsed = new URL(rawUrl.trim());
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch (e) {
      return false;
    }
  }

  function showToast(message) {
    if (!els.toast) return;
    if (toastTimer) clearTimeout(toastTimer);
    els.toast.textContent = "";
    requestAnimationFrame(function () {
      els.toast.textContent = message;
      els.toast.classList.add("is-visible");
    });
    toastTimer = setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  function applyTheme(theme) {
    var next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", next === "dark" ? "#200D16" : "#FCE4EC");
    }

    if (els.themeToggle) {
      var isDark = next === "dark";
      els.themeToggle.setAttribute("aria-pressed", String(isDark));
      els.themeToggle.setAttribute(
        "aria-label",
        isDark ? "Ubah ke tema pink terang" : "Ubah ke tema gelap velvet"
      );
    }
    if (els.themeToggleLabel) {
      els.themeToggleLabel.textContent = next === "dark" ? "Mode Pink" : "Mode Gelap";
    }

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {
      // Abaikan jika penyimpanan lokal dibatasi.
    }
  }

  function showOnlyState(state) {
    if (els.linksList) els.linksList.hidden = state !== "list";
    if (els.stateLoading) els.stateLoading.hidden = state !== "loading";
    if (els.stateEmpty) els.stateEmpty.hidden = state !== "empty";
    if (els.stateError) els.stateError.hidden = state !== "error";
  }

  function renderProfile(profile) {
    if (!profile) return;
    if (els.profileName && profile.name) els.profileName.textContent = profile.name;
    if (els.profileHandle && profile.handle) els.profileHandle.textContent = profile.handle;
    if (els.profileBio && profile.bio) els.profileBio.textContent = profile.bio;
    if (els.avatarMonogram && profile.monogram) {
      els.avatarMonogram.textContent = profile.monogram.slice(0, 2);
    }

    var avatarUrl = typeof profile.avatarUrl === "string" ? profile.avatarUrl.trim() : "";
    if (els.avatarImg && els.avatarMonogram && avatarUrl) {
      els.avatarImg.onload = function () {
        els.avatarImg.hidden = false;
        els.avatarMonogram.hidden = true;
      };
      els.avatarImg.onerror = function () {
        els.avatarImg.hidden = true;
        els.avatarMonogram.hidden = false;
      };
      els.avatarImg.alt = "Foto profil " + (profile.name || "dewsy");
      var currentSrc = els.avatarImg.getAttribute("src") || "";
      if (currentSrc !== avatarUrl) {
        els.avatarImg.src = avatarUrl;
      }
      if (els.avatarImg.complete && els.avatarImg.naturalWidth > 0) {
        els.avatarImg.hidden = false;
        els.avatarMonogram.hidden = true;
      }
    } else if (els.avatarImg && els.avatarMonogram) {
      els.avatarImg.hidden = true;
      els.avatarMonogram.hidden = false;
    }
  }

  function createIconSvg(iconKey) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "22");
    svg.setAttribute("height", "22");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = ICON_PATHS[iconKey] || ICON_PATHS.link;
    return svg;
  }

  function bindCopyButton(btn) {
    btn.addEventListener("click", function () {
      var url = btn.getAttribute("data-copy-url") || "";
      var title = btn.getAttribute("data-copy-title") || "tautan";
      if (!url) return;

      copyText(url)
        .then(function () {
          btn.classList.add("is-copied");
          btn.innerHTML = CHECK_ICON + '<span class="sr-only">Tersalin</span>';
          showToast("Tautan " + title + " disalin");
          setTimeout(function () {
            btn.classList.remove("is-copied");
            btn.innerHTML = COPY_ICON + '<span class="sr-only">Salin</span>';
          }, 1600);
        })
        .catch(function () {
          showToast("Gagal menyalin tautan. Tekan lama lalu salin manual.");
        });
    });
  }

  function renderLinks(links) {
    if (!els.linksList) return;
    var validLinks = links.filter(function (item) {
      return item && typeof item.title === "string" && isSafeHttpUrl(item.url);
    });

    if (els.linksCount) {
      els.linksCount.textContent = validLinks.length + " tautan";
    }

    if (validLinks.length === 0) {
      showOnlyState("empty");
      return;
    }

    els.linksList.innerHTML = "";

    validLinks.forEach(function (item) {
      var li = document.createElement("li");
      li.className = item.featured ? "link-row link-row--featured" : "link-row";

      var anchor = document.createElement("a");
      anchor.className = item.featured ? "link-card link-card--featured" : "link-card";
      anchor.href = item.url.trim();
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";

      var iconWrap = document.createElement("span");
      iconWrap.className = "link-icon-wrap";
      iconWrap.setAttribute("aria-hidden", "true");
      iconWrap.appendChild(createIconSvg(item.icon));

      var body = document.createElement("span");
      body.className = "link-body";

      var title = document.createElement("span");
      title.className = "link-title";
      title.textContent = item.title;
      body.appendChild(title);

      if (item.description) {
        var desc = document.createElement("span");
        desc.className = "link-desc";
        desc.textContent = item.description;
        body.appendChild(desc);
      }

      var meta = document.createElement("span");
      meta.className = "link-meta";
      meta.textContent = item.domain || new URL(item.url.trim()).hostname.replace(/^www\./, "");
      body.appendChild(meta);

      var cta = document.createElement("span");
      cta.className = "link-cta";
      cta.textContent = item.cta || "Buka Tautan";

      anchor.appendChild(iconWrap);
      anchor.appendChild(body);
      anchor.appendChild(cta);

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = item.featured
        ? "copy-link-btn copy-link-btn--featured"
        : "copy-link-btn";
      copyBtn.setAttribute("data-copy-url", item.url.trim());
      copyBtn.setAttribute("data-copy-title", item.title);
      copyBtn.setAttribute("aria-label", "Salin tautan " + item.title);
      copyBtn.innerHTML = COPY_ICON + '<span class="sr-only">Salin</span>';
      bindCopyButton(copyBtn);

      li.appendChild(anchor);
      li.appendChild(copyBtn);
      els.linksList.appendChild(li);
    });

    showOnlyState("list");
  }

  function loadFromConfig() {
    var config = window.DEWSY_CONFIG;
    if (!config || !Array.isArray(config.links)) {
      showOnlyState("error");
      return;
    }
    renderProfile(config.profile);
    renderLinks(config.links);
  }

  function openShareDialog(trigger) {
    lastShareTrigger = trigger || null;
    if (els.pageUrlInput) {
      els.pageUrlInput.value = window.location.href;
    }
    if (els.dialogFeedback) {
      els.dialogFeedback.textContent = "";
    }
    if (els.nativeShareBtn) {
      els.nativeShareBtn.hidden = typeof navigator.share !== "function";
    }
    if (els.shareDialog && typeof els.shareDialog.showModal === "function") {
      els.shareDialog.showModal();
    } else if (els.shareDialog) {
      els.shareDialog.setAttribute("open", "");
    }
  }

  function closeShareDialog() {
    if (els.shareDialog && typeof els.shareDialog.close === "function") {
      els.shareDialog.close();
    } else if (els.shareDialog) {
      els.shareDialog.removeAttribute("open");
    }
    if (lastShareTrigger && typeof lastShareTrigger.focus === "function") {
      lastShareTrigger.focus();
    }
  }

  function init() {
    var currentTheme = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(currentTheme);

    if (els.themeToggle) {
      els.themeToggle.addEventListener("click", function () {
        var now = document.documentElement.getAttribute("data-theme");
        applyTheme(now === "dark" ? "light" : "dark");
      });
    }

    if (els.shareTrigger) {
      els.shareTrigger.addEventListener("click", function () {
        openShareDialog(els.shareTrigger);
      });
    }

    if (els.profileShareBtn) {
      els.profileShareBtn.addEventListener("click", function () {
        copyText(window.location.href)
          .then(function () {
            showToast("Tautan halaman disalin");
          })
          .catch(function () {
            openShareDialog(els.profileShareBtn);
          });
      });
    }

    if (els.footerCopyBtn) {
      els.footerCopyBtn.addEventListener("click", function () {
        copyText(window.location.href)
          .then(function () {
            showToast("Alamat halaman disalin");
          })
          .catch(function () {
            openShareDialog(els.footerCopyBtn);
          });
      });
    }

    if (els.shareClose) {
      els.shareClose.addEventListener("click", closeShareDialog);
    }

    if (els.shareDialog) {
      els.shareDialog.addEventListener("click", function (event) {
        if (event.target === els.shareDialog) {
          closeShareDialog();
        }
      });
      els.shareDialog.addEventListener("close", function () {
        if (lastShareTrigger && typeof lastShareTrigger.focus === "function") {
          lastShareTrigger.focus();
        }
      });
    }

    if (els.copyPageUrl) {
      els.copyPageUrl.addEventListener("click", function () {
        var url = (els.pageUrlInput && els.pageUrlInput.value) || window.location.href;
        copyText(url)
          .then(function () {
            if (els.dialogFeedback) {
              els.dialogFeedback.textContent = "Tautan halaman berhasil disalin.";
            }
            showToast("Tautan halaman disalin");
          })
          .catch(function () {
            if (els.dialogFeedback) {
              els.dialogFeedback.textContent = "Gagal menyalin otomatis. Pilih teks di atas lalu salin manual.";
            }
          });
      });
    }

    if (els.nativeShareBtn) {
      els.nativeShareBtn.addEventListener("click", function () {
        if (typeof navigator.share !== "function") return;
        navigator
          .share({
            title: document.title,
            text: "Daftar tautan resmi dewsy🩰",
            url: window.location.href
          })
          .catch(function () {
            // Pengguna membatalkan dialog berbagi.
          });
      });
    }

    if (els.retryLoad) {
      els.retryLoad.addEventListener("click", loadFromConfig);
    }

    // Daftarkan tombol salin bawaan HTML lalu sinkronkan dengan links-config.js.
    document.querySelectorAll(".copy-link-btn").forEach(bindCopyButton);
    loadFromConfig();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
