/*!

  Radancy Component Library: {{ include.title }}

  Contributor(s):
  Michael "Spell" Spellacy

*/

(() => {

  "use strict";

  const initTablist = () => {

    // Classes, data attributes, states, and strings.

    const tabListClass = ".tablist";
    const tabListListClass = ".tablist__list";
    const tabListClassName = "tablist__tab";
    const tabListTabClass = `.${tabListClassName}`;
    const tabListDataEnableAnchor = "data-enable-anchor";
    const tabListDataVertical = "data-vertical";
    const tabListDataExposePanels = "data-expose-panels";
    const tabListPanelClass = ".tablist__panel";
    const tabLists = document.querySelectorAll(tabListClass);
    const URLFragment = location.hash.slice(1);
    const interactiveSelector = "a[href], button, input, select, textarea, audio[controls], video[controls], iframe, embed, object, [contenteditable], [tabindex]:not([tabindex='-1'])";

    // A tabpanel only needs tabindex="0" when it has no focusable content of its own;
    // otherwise it's a redundant tab stop ahead of the real focusable elements (ARIA APG).

    const panelNeedsTabindex = (panel) => !panel.querySelector(interactiveSelector);

    // Get the panel ID a tab points to.

    const getPanelID = (tab) => tab.getAttribute("href").replace("#", "");

    // Display which version is in use via console:

    console.log("%c{{ include.title }}%cv{{ include.version }}", "background: #2d2d2d; color: #fff; padding: 6px 10px; border-radius: 16px 0 0 16px; font-weight: 600;" , "background: #6e00ee; color: #fff; padding: 6px 10px; border-radius: 0 16px 16px 0; font-weight: 600;");

    // Selection functions for each tablist, used by the hashchange listener.

    const tabListSelectors = [];

    // Set up all Tablists on page

    tabLists.forEach((list, e) => {

      const index = e + 1;

      list.setAttribute("id", `tablist-${index}`);

      const listContainer = list.querySelector(tabListListClass);
      const isVertical = list.hasAttribute(tabListDataVertical);
      const enableAnchor = list.hasAttribute(tabListDataEnableAnchor);

      // Unselected panels are hidden by default. With data-expose-panels, they stay rendered but are made inert instead.

      const hideAttribute = list.hasAttribute(tabListDataExposePanels) ? "inert" : "hidden";

      listContainer.setAttribute("role", "tablist");

      if (isVertical) {

        listContainer.setAttribute("aria-orientation", "vertical");

      }

      // Get all tabs within tablist.

      const tabs = Array.from(listContainer.querySelectorAll(tabListTabClass));

      // Get all tabpanels within tablist.

      const panels = Array.from(list.querySelectorAll(tabListPanelClass));

      // All four arrow keys move between tabs in either orientation. Intentionally more forgiving than the
      // ARIA APG (which pairs keys with orientation), so users who reach for Up/Down out of habit aren't met with a silent page scroll.

      const prevKeys = ["ArrowLeft", "ArrowUp"];
      const nextKeys = ["ArrowRight", "ArrowDown"];

      // Select a tab and show its panel. "url" is "push", "replace", or omitted to leave the URL alone.

      const selectTab = (tab, url) => {

        const panelID = getPanelID(tab);

        // Look the panel up by ID within this tablist. Avoids querySelector, which throws on IDs that start with a digit or contain special characters.

        const panelTarget = panels.find((panel) => panel.id === panelID);

        tabs.forEach((item) => {

          item.setAttribute("aria-selected", "false");
          item.setAttribute("tabindex", "-1");

        });

        // Hide any open panels

        panels.forEach((panel) => {

          panel.setAttribute(hideAttribute, "");
          panel.removeAttribute("tabindex");

        });

        // Show selected panel

        if (panelTarget) {

          panelTarget.removeAttribute(hideAttribute);

          if (panelNeedsTabindex(panelTarget)) {

            panelTarget.setAttribute("tabindex", "0");

          }

        }

        // Highlight selected tab

        tab.setAttribute("aria-selected", "true");
        tab.removeAttribute("tabindex");

        // Update URL. Clicks push a history entry; arrow keys replace it so Back isn't flooded with one entry per keypress.

        if (enableAnchor && url && location.hash !== `#${panelID}`) {

          history[url === "push" ? "pushState" : "replaceState"](null, "", `#${panelID}`);

        }

      };

      // Prep each tab.

      tabs.forEach((tab) => {

        const tabID = getPanelID(tab);

        tab.parentElement.setAttribute("role", "presentation");
        tab.setAttribute("aria-controls", tabID);
        tab.setAttribute("id", `tab-${tabID}`);
        tab.setAttribute("role", "tab");

        tab.addEventListener("click", (e) => {

          selectTab(tab, "push");

          e.preventDefault();

        });

        tab.addEventListener("keydown", (e) => {

          if (![...prevKeys, ...nextKeys, "Home", "End"].includes(e.key)) return;

          e.preventDefault(); // Prevent default scrolling behavior when arrows keys clicked.

          // Get the index of the currently focused tab and calculate the new one.

          let focusedIndex = tabs.indexOf(tab);

          if (prevKeys.includes(e.key)) {

            focusedIndex = (focusedIndex - 1 + tabs.length) % tabs.length;

          } else if (nextKeys.includes(e.key)) {

            focusedIndex = (focusedIndex + 1) % tabs.length;

          } else if (e.key === "Home") {

            focusedIndex = 0;

          } else if (e.key === "End") {

            focusedIndex = tabs.length - 1;

          }

          // Focus and select

          tabs[focusedIndex].focus();
          selectTab(tabs[focusedIndex], "replace");

        });

      });

      panels.forEach((panel) => {

        panel.setAttribute("aria-labelledby", `tab-${panel.id}`);
        panel.setAttribute("role", "tabpanel");

      });

      // Select tab based on hash, otherwise the first tab.

      const findTab = (hash) => tabs.find((tab) => getPanelID(tab) === hash);

      selectTab(findTab(URLFragment) || tabs[0]);

      // Keep tablist in sync with the URL when the hash changes (Back/Forward, in-page links).

      tabListSelectors.push((hash) => {

        const match = findTab(hash);

        if (match) {

          selectTab(match);

        } else if (!hash && enableAnchor) {

          selectTab(tabs[0]);

        }

      });

    });

    window.addEventListener("hashchange", () => {

      const hash = location.hash.slice(1);

      tabListSelectors.forEach((select) => select(hash));

    });

    // All TabList panels must have unique IDs. Check to see if duplicate ID's exist and alert developer.

    const seenPanelIDs = new Set();

    document.querySelectorAll(tabListPanelClass).forEach((panel) => {

      if (seenPanelIDs.has(panel.id)) {

        console.log(`%c Warning: Duplicate Tablist ID found: #${panel.id}. Tab panels must only contain unique ID values. `, "background: #ff0000; color: #fff");

      }

      seenPanelIDs.add(panel.id);

    });

  }

  initTablist();

})();
