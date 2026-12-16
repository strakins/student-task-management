
"use strict";

/* ---------------------------------------------------------
   1. SHORTCUTS TO HTML ELEMENTS
   --------------------------------------------------------- */

const els = {
    views: document.querySelectorAll(".view"),
    navButtons: document.querySelectorAll(".nav-item"),
};


/* ---------------------------------------------------------
   2. VIEW SWITCHING
   --------------------------------------------------------- */

function showView(viewId) {

    // Show selected view and hide the others
    els.views.forEach((view) => {
        view.hidden = view.id !== viewId;
    });

    // Update active navigation button
    els.navButtons.forEach((button) => {
        button.classList.toggle(
            "active",
            button.dataset.view === viewId
        );
    });

    // Scroll to the top
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* ---------------------------------------------------------
   3. EVENT LISTENERS
   --------------------------------------------------------- */

els.navButtons.forEach((button) => {

    button.addEventListener("click", (event) => {

        // Prevent browser from refreshing or jumping
        event.preventDefault();

        // Get the selected view from data-view
        const viewId = button.dataset.view;

        showView(viewId);

    });

});


/* ---------------------------------------------------------
   4. START APPLICATION
   --------------------------------------------------------- */

// Display Dashboard when the application loads
showView("dashboard");
