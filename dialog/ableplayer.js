/*!

  Radancy Component Library: Dialog, Able Player Add-on (Prototype)

  Swaps Dialog's own player for Able Player (https://ableplayer.github.io/ableplayer/) on any trigger with data-ableplayer. The page must load jQuery
  (3.5+) and Able Player itself, before this script; if either is missing, Dialog falls back to its own player.

  Contributor(s):
  Michael "Spell" Spellacy

*/

(() => {

  "use strict";

  const triggerAttribute = "data-ableplayer";
  const passThroughPrefix = "data-ableplayer-";
  const supportedTypes = ["video", "youtube", "vimeo"];
  const videoMimeTypes = { mp4: "video/mp4", webm: "video/webm", ogv: "video/ogg" };

  const players = new WeakMap();

  let playerCount = 0;

  const youtubeId = (src) => {

    const url = new URL(src);

    return url.searchParams.get("v") || url.pathname.split("/").filter(Boolean).pop();

  };

  const vimeoId = (src) => new URL(src).pathname.split("/").find(part => /^\d+$/.test(part));

  const appendTrack = (video, kind, { src, label, srclang, default: isDefault }) => {

    const track = document.createElement("track");

    track.kind = kind;
    track.src = src;

    if (label) track.label = label;
    if (srclang) track.srclang = srclang;
    if (isDefault) track.default = true;

    video.append(track);

  };

  // Build the media element Able Player expects, from the settings Dialog has already parsed off the trigger.

  document.addEventListener("dialog:media", (event) => {

    const trigger = event.target;

    if (!trigger.hasAttribute(triggerAttribute)) return;

    if (typeof AblePlayer === "undefined" || typeof jQuery === "undefined") {

      console.warn("Dialog: data-ableplayer is set, but jQuery and/or Able Player aren't loaded on this page. Using Dialog's own player instead.", trigger);

      return;

    }

    const { type, src, poster, captions, descriptionTrack, disableAutoplay, disableAutoCaptions } = event.detail;

    let { descriptionMedia } = event.detail;

    if (!supportedTypes.includes(type)) {

      console.warn(`Dialog: Able Player doesn't support "${type}" video. Using Dialog's own player instead.`, trigger);

      return;

    }

    // A separately produced, described version is only supported for self-hosted video. For YouTube and Vimeo, use a .vtt description track instead:
    // Able Player's YouTube source swap loses keyboard focus (its restoreFocus() looks up the <video> it already removed). Vimeo likely shares the
    // bug. Revisit once https://github.com/ableplayer/ableplayer/issues/819 is fixed.

    if (descriptionMedia && (type !== "video" || descriptionMedia.type !== "video")) {

      console.warn(`Dialog: In Able Player mode, an audio-described ${type} video isn't supported. Use a .vtt description track instead. Ignoring data-audio-description.`, trigger);

      descriptionMedia = null;

    }

    const video = document.createElement("video");

    video.id = `dialog-ableplayer-${++playerCount}`;
    video.preload = "auto";

    // No "Media player" heading by default: the dialog already has an accessible name (and its own heading, with data-heading), and holds nothing
    // but the player. Can still be overridden with data-ableplayer-heading-level.

    video.dataset.headingLevel = "0";

    if (poster) video.poster = poster;

    // Known Able Player bug: with autoplay set, swapping to or from a described version (data-desc-src) restarts the video from the beginning
    // instead of keeping its position. See https://github.com/ableplayer/ableplayer/issues/821.

    if (!disableAutoplay) video.setAttribute("autoplay", "");
    if (disableAutoCaptions) video.dataset.stateCaptions = "off";

    switch (type) {

      case "video": {

        const source = document.createElement("source");
        const extension = src.match(/\.(mp4|webm|ogv)($|[?#])/i)?.[1].toLowerCase();

        source.src = src;
        source.type = videoMimeTypes[extension] ?? "video/mp4";

        if (descriptionMedia) source.dataset.descSrc = descriptionMedia.src;

        video.append(source);

        break;

      }

      case "youtube": {

        video.dataset.youtubeId = youtubeId(src);
        video.dataset.youtubeNoCookie = "true";

        break;

      }

      case "vimeo": {

        video.dataset.vimeoId = vimeoId(src);

        break;

      }

    }

    captions.forEach(track => appendTrack(video, "captions", track));

    if (descriptionTrack) appendTrack(video, "descriptions", descriptionTrack);

    // Pass-through: data-ableplayer-foo="bar" on the trigger becomes data-foo="bar" on the media element, for any Able Player option Dialog has no
    // attribute of its own for. Applied last, so it can override the mappings above.

    Array.from(trigger.attributes).filter(({ name }) => name.startsWith(passThroughPrefix)).forEach(({ name, value }) => {

      video.setAttribute(`data-${name.slice(passThroughPrefix.length)}`, value);

    });

    event.detail.media = video;

    event.preventDefault();

  });

  // Able Player needs its media element in the DOM before it can build around it, so create it once the dialog is open.

  document.addEventListener("dialog:open", ({ target: trigger, detail: { dialog } }) => {

    if (!trigger.hasAttribute(triggerAttribute)) return;

    const video = dialog.querySelector("video[id^='dialog-ableplayer-']");

    if (!video) return;

    const player = new AblePlayer(jQuery(video));

    // Known Able Player bug: entering fullscreen while the video is playing fades out its controls, focused fullscreen button included, so keyboard
    // focus falls back to <body>. Not caused by the dialog; see https://github.com/ableplayer/ableplayer/issues/825.

    // Known Able Player bug: the transcript's auto scroll doesn't follow playback, so the highlighted line scrolls out of view. Not caused by the
    // dialog; see https://github.com/ableplayer/ableplayer/issues/826.

    // Known Able Player bug: after opening the transcript from the keyboard, Tab and Shift+Tab can't leave its "Window options" button; only
    // Escape (closing the transcript) gets out. Not caused by the dialog; see https://github.com/ableplayer/ableplayer/issues/827.

    // Known Able Player bug: toggle buttons (descriptions, single-track captions) report an inverted aria-pressed state alongside a label that
    // changes with state. Not caused by the dialog; see https://github.com/ableplayer/ableplayer/issues/798.

    // Able Player adds its own dialogs (preferences, resize) and their overlay to the end of <body>. Outside our modal <dialog> they're inert and sit
    // below it, so move them in as soon as they appear. Opening one also sets inert on every direct child of <body>, our dialog included; undo that
    // for our dialog, or focus can't reach the moved-in dialog either. Able Player's own dialog still traps Tab and handles Escape.

    const adoptAblePlayerDialogs = () => {

      document.querySelectorAll("body > .able-modal-dialog, body > .able-modal-overlay").forEach(element => dialog.append(element));

      if (dialog.inert) dialog.inert = false;

    };

    const observer = new MutationObserver(adoptAblePlayerDialogs);

    observer.observe(document.body, { childList: true });
    observer.observe(dialog, { attributes: true, attributeFilter: ["inert"] });

    adoptAblePlayerDialogs();

    // ableplayer.css centers the transcript window over the player until the viewer moves it. Able Player then positions it itself, with inline top
    // and left, so mark it as moved to drop the centering. Able Player adds .able-drag as a move starts, by mouse or keyboard (Window options > Move),
    // after measuring where the window currently sits, so it doesn't jump.

    const dragObserver = new MutationObserver(records => records.forEach(({ target }) => {

      if (target.matches(".able-transcript-area.able-drag")) target.setAttribute("data-dialog-moved", "");

    }));

    dragObserver.observe(dialog, { attributes: true, attributeFilter: ["class"], subtree: true });

    players.set(dialog, { player, observer, dragObserver });

  });

  // Tear the player down on close, removing the preferences dialogs it added to the page.

  document.addEventListener("dialog:close", ({ detail: { dialog } }) => {

    const { player, observer, dragObserver } = players.get(dialog) ?? {};

    if (!player) return;

    observer.disconnect();
    dragObserver.disconnect();

    try { player.pauseMedia?.(); } catch {}

    player.dispose();

    players.delete(dialog);

  });

})();
