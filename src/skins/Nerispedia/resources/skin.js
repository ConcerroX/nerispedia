var mdc = require("./theme/material-components-web.min.js");

// Responsive drawer per https://m2.material.io/components/navigation-drawer/web
//   >= 840px → dismissible (content pushed via native CSS + selector)
//   <  840px → modal (scrim inserted dynamically, overlays content)
(function () {
    var drawerEl = document.querySelector(".mdc-drawer")
    var topAppBarEl = document.querySelector(".mdc-top-app-bar")
    var sidebarNav = document.getElementById("sidebar-nav")
    var mainContentEl = document.getElementById("mainContent")

    if (!drawerEl) return

    var BREAKPOINT = 840
    var drawer = null
    var topAppBar = null
    var scrimEl = null
    var currentMode = null

    if (topAppBarEl) {
        topAppBar = mdc.topAppBar.MDCTopAppBar.attachTo(topAppBarEl)
    }

    function removeScrim() {
        if (scrimEl) {
            scrimEl.parentNode.removeChild(scrimEl)
            scrimEl = null
        }
    }

    function ensureScrim() {
        if (scrimEl) return
        scrimEl = document.createElement("div")
        scrimEl.className = "mdc-drawer-scrim"
        drawerEl.parentNode.insertBefore(scrimEl, drawerEl.nextSibling)
    }

    function initDrawer(mode) {
        if (mode === currentMode) return
        currentMode = mode

        if (drawer) {
            drawer.destroy()
            drawer = null
        }

        drawerEl.classList.remove("mdc-drawer--dismissible", "mdc-drawer--modal")

        if (mode === "modal") {
            ensureScrim()
            drawerEl.classList.add("mdc-drawer--modal")
        } else {
            removeScrim()
            drawerEl.classList.add("mdc-drawer--dismissible")
        }

        drawer = new mdc.drawer.MDCDrawer(drawerEl)

        if (topAppBar) {
            topAppBar.listen("MDCTopAppBar:nav", function () {
                drawer.open = !drawer.open
            })
        }
    }

    // Modal best practice: close drawer on sidebar link click
    if (sidebarNav) {
        sidebarNav.addEventListener("click", function () {
            if (currentMode === "modal" && drawer && drawer.open) {
                drawer.open = false
            }
        })
    }

    // Restore focus after drawer closes
    document.body.addEventListener("MDCDrawer:closed", function () {
        if (mainContentEl) {
            var el = mainContentEl.querySelector("a, button, input, [tabindex]")
            if (el) el.focus()
        }
    })

    // Activate ripple on sidebar list
    if (sidebarNav) {
        mdc.list.MDCList.attachTo(sidebarNav)
    }

    var mql = window.matchMedia("(max-width: " + (BREAKPOINT - 1) + "px)")
    mql.addEventListener("change", function (e) {
        initDrawer(e.matches ? "modal" : "dismissible")
    })
    initDrawer(mql.matches ? "modal" : "dismissible")
})();

(function () {
    var iconMap = {
        "ca-view": "book",
        "ca-ve-edit": "edit",
        "ca-edit": "code",
        "ca-history": "history"
    }

    function activeTabId() {
        var params = new URLSearchParams(window.location.search)
        var veAction = params.get("veaction")
        var action = params.get("action")
        if (veAction === "edit" || veAction === "editsource") return "ca-ve-edit"
        if (action === "edit" || action === "submit") return "ca-edit"
        if (action === "history") return "ca-history"
        if (!action || action === "view") return "ca-view"
        return null
    }

    function applyActiveTab(activeId) {
        var wantedId = activeId || activeTabId()
        document.querySelectorAll("#page-tab-bar a").forEach(function (tab) {
            var isActive = wantedId ? tab.id === wantedId : tab.classList.contains("selected")
            tab.classList.toggle("mdc-tab--active", isActive)
            tab.classList.toggle("mdc-ripple-primary", isActive)
            if (!isActive) tab.classList.add("mdc-ripple-surface")

            var indicator = tab.querySelector(".mdc-tab-indicator")
            if (indicator) indicator.classList.toggle("mdc-tab-indicator--active", isActive)

            var icon = tab.querySelector(".mdc-tab__icon")
            if (icon && !icon.dataset.initialized) {
                icon.textContent = iconMap[tab.id] || ""
                icon.dataset.initialized = "1"
            }
            if (!tab.dataset.rippleAttached) {
                mdc.ripple.MDCRipple.attachTo(tab)
                tab.dataset.rippleAttached = "1"
            }
        })
    }

    applyActiveTab()
    mw.hook("ve.activationComplete").add(function () {
        applyActiveTab("ca-ve-edit")
    })
    mw.hook("ve.deactivationComplete").add(function () {
        applyActiveTab()
    })
})()
