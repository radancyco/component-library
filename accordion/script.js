/*!

  Radancy Component Library: {{ include.title }}

  Contributor(s):
  Michael "Spell" Spellacy

*/

(() => {

  "use strict";

  const loadLanguagePack = (url, callback) => {

    // Install Language Pack.

    let componentLanguagePack = document.getElementById("component-library-language-pack");

    // Already loaded, or already failed: run now.

    if (typeof componentLibraryLanguagePackLoaded !== "undefined" || componentLanguagePack?.hasAttribute("data-failed")) {

      callback();

      return;

    }

    if (!componentLanguagePack) {

      componentLanguagePack = document.createElement("script");

      componentLanguagePack.setAttribute("src", url);
      componentLanguagePack.setAttribute("id", "component-library-language-pack");

      componentLanguagePack.addEventListener("error", () => {

        componentLanguagePack.setAttribute("data-failed", "");

        console.warn("Radancy Component Library: Language pack failed to load. Labels will be blank.");

      });

      document.head.appendChild(componentLanguagePack);

    }

    // Only one of these fires.

    componentLanguagePack.addEventListener("load", callback, { once: true });
    componentLanguagePack.addEventListener("error", callback, { once: true });

  };

  const initAccordion = () => {

    // Pages with <html data-relative-path> load shared libraries through a same-origin proxy. Everywhere else (docs, CodePen) loads from the CDN.

    const languagePackPath = "/shared-libraries/rcl-language-pack/rolling/init.min.js";
    const languagePackUrl = document.documentElement.hasAttribute("data-relative-path") ? languagePackPath : `https://clientfiles.tmpwebeng.com${languagePackPath}`;

    loadLanguagePack(languagePackUrl, () => {

      // Display which version is in use via console:

      console.log("%c{{ include.title }}%cv{{ include.version }}", "background: #2d2d2d; color: #fff; padding: 6px 10px; border-radius: 16px 0 0 16px; font-weight: 600;" , "background: #6e00ee; color: #fff; padding: 6px 10px; border-radius: 0 16px 16px 0; font-weight: 600;");

      // Classes, data attributes, states, and strings.

      const accordionClass = ".accordion";
      const accordionCloseClassName = "accordion__close";
      const accordionCloseClass = `.${accordionCloseClassName}`;
      const accordionToggleClassName = "accordion__toggle";
      const accordionArrowClassName = "accordion__arrow";
      const accordionToggleClass = `.${accordionToggleClassName}`;
      const accordionToggleAllClass = ".accordion__toggle-all";
      const accordionHeadingClassName = "accordion__heading";
      const accordionPanelClass = ".accordion__panel";
      const accordionDataActiveState = "data-active";
      const accordionDataDefaultOpen = "data-open";
      const accordionDataOverlay = "data-overlay";
      const accordionDataCloseButton = "data-close";
      const accordionDataEnableAnchor = "data-enable-anchor";
      const accordionDataFixedHeight = "data-fixed-height";
      const accordionDataMultiOpen = "data-multiple";
      const accordionDataRemoveArrow = "data-remove-arrow";
      const accordions = document.querySelectorAll(accordionClass);
      const URLFragment = location.hash.slice(1);

      // Keep the URL in step with open items. Opening adds one history entry (skipped if the URL already points at the item).
      // Closing the item the URL points at removes the fragment without adding an entry, so the URL never points at closed content.
      // The entry a close leaves behind is marked, so the next open overwrites it instead of stacking up duplicate entries.

      const updateURLFragment = (id, isOpen) => {

        const fragment = `#${id}`;

        if (isOpen && location.hash !== fragment) {

          history[history.state?.rclFragmentCleared ? "replaceState" : "pushState"](null, "", fragment);

        } else if (!isOpen && location.hash === fragment) {

          history.replaceState({ rclFragmentCleared: true }, "", location.pathname + location.search);

        }

      };

      // Sync functions for each accordion, used by the hashchange listener.

      const accordionSyncs = [];

      // Language

      const accordionCloseButtonLabel = window.accordionCloseButtonLabel ?? "";

      // Loop through and set up all accordions on the page.

      accordions.forEach((accordion, index) => {

        // Set unique ID on all accordions.

        accordion.setAttribute("id", `accordion-${index + 1}`);

        const enableAnchor = accordion.hasAttribute(accordionDataEnableAnchor);

        // Get all buttons within accordion.

        const accordionToggles = accordion.querySelectorAll(accordionToggleClass);

        // Get all panels within accordion.

        const accordionPanels = accordion.querySelectorAll(accordionPanelClass);

        // Set variable for selected button target.

        let expandedButton = null;

        // Get "Toggle All " button.

        const btnToggleAll = accordion.querySelector(accordionToggleAllClass);

        // Loop through each toggle button.

        accordionToggles.forEach(btn => {

          // Get button ID. Remember: ID's should always be unique.

          const buttonID = btn.getAttribute("id");

          // Set up each button.

          btn.setAttribute("aria-controls", `accordion-${buttonID}`);
          btn.setAttribute("aria-expanded", "false");

          // Add Toggle Arrow

          if (!accordion.hasAttribute(accordionDataRemoveArrow)) {

            const toggleState = document.createElement("span");

            toggleState.setAttribute("aria-hidden", "true");
            toggleState.classList.add(accordionArrowClassName);
            btn.prepend(toggleState);

          }

          // Handle button click.

          btn.addEventListener("click", () => {

            const isExpanded = btn.getAttribute("aria-expanded") === "true";

            if (!accordion.hasAttribute(accordionDataMultiOpen)) {

              accordionToggles.forEach(button => {

                button.setAttribute("aria-expanded", "false");

              });

            }

            btn.setAttribute("aria-expanded", isExpanded ? "false" : "true");

            // Add "data-active" attribute on the parent accordion. Might be useful to achieve interesting UX.

            accordion.setAttribute(accordionDataActiveState, "");

            // If "Toggle All" button is present, then always set it to false.

            if (btnToggleAll) {

              btnToggleAll.setAttribute("aria-pressed", "false");

            }

            // Place focus on close button if present.

            if (accordion.hasAttribute(accordionDataCloseButton)) {

              btn.nextElementSibling.querySelector(accordionCloseClass).focus();

            }

            // Update URL fragment if enabled.

            if (enableAnchor) {

              updateURLFragment(buttonID, !isExpanded);

            }

          });

          // Default open based on URL fragment or data-open attribute.

          if (buttonID === URLFragment || (!expandedButton && btn.hasAttribute(accordionDataDefaultOpen))) {

            // Add "data-active" to parent.

            accordion.setAttribute(accordionDataActiveState, "");

            // Open targeted element.

            expandedButton = btn;

          }

        });

        if (expandedButton) {

          expandedButton.setAttribute("aria-expanded", "true");

        }

        // If "Toggle All" button is present...

        if (btnToggleAll) {

          btnToggleAll.setAttribute("aria-pressed", "false");

          if (!accordion.hasAttribute(accordionDataRemoveArrow)) {

            const toggleAllState = document.createElement("span");

            toggleAllState.setAttribute("aria-hidden", "true");
            toggleAllState.classList.add(accordionArrowClassName);
            btnToggleAll.append(toggleAllState);

          }

          // Toggle All Event

          btnToggleAll.addEventListener("click", function () {

            const isPressed = this.getAttribute("aria-pressed");

            this.setAttribute("aria-pressed", isPressed === "true" ? "false" : "true");

            // Get all accordion buttons and handle their state based on toggle button state.

            accordionToggles.forEach(btn => {

              btn.setAttribute("aria-expanded", isPressed === "true" ? "false" : "true");

              // Collapsing all clears the URL fragment if it points at one of these items.

              if (enableAnchor && isPressed === "true") {

                updateURLFragment(btn.id, false);

              }

            });

          });

        }

        // Loop through each panel.

        accordionPanels.forEach(panel => {

          // Set up each disclosure.

          const currentPanel = panel.previousElementSibling;

          let panelID;

          if (currentPanel.classList.contains(accordionHeadingClassName)) {

            panelID = currentPanel.querySelector(accordionToggleClass).getAttribute("id");

          } else {

            panelID = currentPanel.getAttribute("id");

          }

          panel.setAttribute("id", `accordion-${panelID}`);

          // To better support scrolling and repositioned focus, the panels should have a proper role and accName.

          if (accordion.hasAttribute(accordionDataFixedHeight) || accordion.hasAttribute(accordionDataOverlay)) {

            panel.setAttribute("role", "region");
            panel.setAttribute("aria-labelledby", panelID);

          }

          // To better support inner-scrolling, the panels must be focusable.

          if (accordion.hasAttribute(accordionDataFixedHeight)) {

            panel.setAttribute("tabindex", "0");

          }

          // Add close button

          if (accordion.hasAttribute(accordionDataCloseButton)) {

            const closeButton = document.createElement("button");

            closeButton.setAttribute("aria-label", accordionCloseButtonLabel);
            closeButton.classList.add(accordionCloseClassName);

            closeButton.addEventListener("click", () => {

              // Look up the toggle by ID. The panel's previous sibling is the heading, not the button, when headings are used.

              const thisButton = document.getElementById(panelID);

              // Remove "data-active" attribute.

              accordion.removeAttribute(accordionDataActiveState);

              // Reset button state, move focus to button that initiated click.

              thisButton.setAttribute("aria-expanded", "false");
              thisButton.focus();

              if (enableAnchor) {

                updateURLFragment(panelID, false);

              }

            });

            panel.prepend(closeButton);

          }

        });

        // Back/Forward and in-page links: open the item named in the URL.
        // With no fragment, anchor-enabled accordions return to how they looked on page load.

        const initialState = Array.from(accordionToggles, btn => btn.getAttribute("aria-expanded"));

        accordionSyncs.push((hash) => {

          const match = Array.from(accordionToggles).find(btn => btn.id === hash);

          if (match) {

            if (!accordion.hasAttribute(accordionDataMultiOpen)) {

              accordionToggles.forEach(btn => btn.setAttribute("aria-expanded", "false"));

            }

            match.setAttribute("aria-expanded", "true");
            accordion.setAttribute(accordionDataActiveState, "");

          } else if (!hash && enableAnchor) {

            accordionToggles.forEach((btn, i) => btn.setAttribute("aria-expanded", initialState[i]));

          } else {

            return;

          }

          if (btnToggleAll) {

            btnToggleAll.setAttribute("aria-pressed", "false");

          }

        });

      });

      window.addEventListener("hashchange", () => {

        const hash = location.hash.slice(1);

        accordionSyncs.forEach(sync => sync(hash));

      });

      // Check for duplicate IDs and log a warning

      const buttonIDs = Array.from(document.querySelectorAll(accordionToggleClass)).map(btn => btn.id);

      buttonIDs.forEach((id, index) => {

        if (buttonIDs.indexOf(id, index + 1) !== -1) {

          console.warn(`%c Warning: Duplicate Accordion ID found: #${id}. Accordions must have unique ID values.`, "background: #ff0000; color: #fff");

        }

      });

    });

  };

  initAccordion();

})();