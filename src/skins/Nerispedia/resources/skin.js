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
})()
