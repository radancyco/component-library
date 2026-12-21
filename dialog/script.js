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

  const initDialog = () => {

    // Pages with <html data-relative-path> load shared libraries through a same-origin proxy. Everywhere else (docs, CodePen) loads from the CDN.

    const languagePackPath = "/shared-libraries/rcl-language-pack/rolling/init.min.js";
    const languagePackUrl = document.documentElement.hasAttribute("data-relative-path") ? languagePackPath : `https://clientfiles.tmpwebeng.com${languagePackPath}`;

    loadLanguagePack(languagePackUrl, () => {

      // Display which version is in use via console:

      {% include version.html %}

      // Classes, data attributes, states, and strings.

      const dialogTriggerClass = ".dialog-trigger";
      const dialogDataPlayButton = "data-play-button";
      const dialogTriggerPlayClassName = "dialog-trigger__play";
      const dialogDataLabel = "data-label";
      const dialogDataLabelledby = "data-labelledby";
      const dialogDataAriaDescription = "data-description";
      const dialogDataCaption = "data-caption";
      const dialogDataDescription = "data-audio-description";
      const dialogDataHeading = "data-enable-heading";
      const dialogDataHasHeading = "data-has-heading";
      const dialogDataHasContent = "data-has-content";
      const dialogDataHasIframe = "data-has-iframe";
      const dialogDataTranscriptFragment = "data-transcript-fragment";
      const dialogDataTranscriptFetch = "data-transcript-fetch";
      const dialogDataDisableAutoplay = "data-disable-autoplay";
      const dialogDataDisableAutoCaptions = "data-disable-auto-captions";
      const dialogDataPoster = "data-poster";
      const dialogDataClass = "data-class";
      const dialogDataYoutubeShorts = "data-youtube-shorts";
      const dialogDataDynamicLabel = "data-dynamic-label";
      const dialogDataDynamicAlt = "data-dynamic-alt";
      const dialogDataAriaDialog = "data-aria-dialog";
      const dialogDataFullscreen = "data-fullscreen";
      const dialogDataInitialFocus = "data-initial-focus";
      const dialogDataSrc = "data-src";
      const dialogDataIframeSrc = "data-iframe-src";
      const dialogDataOpenState = "data-open";
      const dialogBackdropClassName = "dialog-backdrop";
      const dialogClassName = "dialog";
      const dialogHeadingClassName = "dialog__heading";
      const dialogHeaderClassName = "dialog__header";
      const dialogControlsClassName = "dialog__controls";
      const dialogControlsBtnClassName = "dialog__controls__btn";
      const dialogControlsCloseClassName = "dialog__controls__btn--close";
      const dialogControlsAudioDescriptionClassName = "dialog__controls__btn--audio-description";
      const dialogControlsTranscriptClassName = "dialog__controls__btn--transcript";
      const dialogContainerClassName = "dialog__container";
      const dialogContainerOpenState = "transcript-open";
      const dialogTranscriptClassName = "dialog__transcript";
      const dialogTranscriptHeadingClassName = "dialog__transcript-heading";
      const dialogTranscriptContentClassName = "dialog__transcript-content";
      const dialogAssetClassName = "dialog__asset";
      const dialogMediaClassName = "dialog__media";

      // Labels come from language-pack.js's labelDialog* page-globals (one block per locale). If the pack fails to load, labels are left blank.

      const dialogCloseLabel = window.labelDialogClose ?? "";
      const dialogAudioDescriptionLabel = window.labelDialogAudioDescription ?? "";
      const dialogTranscriptHeadingLabel = window.labelDialogTranscriptHeading ?? "";
      const dialogTranscriptButtonLabel = window.labelDialogTranscriptButton ?? "";
      const dialogVideoLabel = window.labelDialogVideo ?? "";
      const dialogVideoSuffixLabel = window.labelDialogVideoSuffix ?? "";
      const dialogTranscriptNotFoundLabel = window.labelDialogTranscriptNotFound ?? "";
      const dialogTranscriptFailedLabel = window.labelDialogTranscriptFailed ?? "";
      const dialogContentNotFoundLabel = window.labelDialogContentNotFound ?? "";
      const dialogLoadingContentLabel = window.labelDialogLoadingContent ?? "";
      const dialogContentFailedLabel = window.labelDialogContentFailed ?? "";
      const dialogMissingNameHeadingLabel = window.labelDialogMissingNameHeading ?? "";
      const dialogMissingNameMessageLabel = window.labelDialogMissingNameMessage ?? "";
      const dialogVideoFallbackLabel = window.labelDialogVideoFallback ?? "";
      const dialogIframeFallbackLabel = window.labelDialogIframeFallback ?? "";

      const dialogTriggers = document.querySelectorAll(dialogTriggerClass);
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Infers a dialog's type from data-src, in order. "fetch" matches anything with a #fragment; anything else is an "element" id already on the page.

      const dialogTypeDetectors = [

        { type: "youtube", test: src => src.includes("youtube") },
        { type: "vimeo", test: src => src.includes("vimeo") },
        { type: "cloudflare", test: src => src.includes("cloudflarestream") },
        { type: "brightcove", test: src => src.includes("players.brightcove.net") },
        { type: "video", test: src => /\.(mp4|webm|ogv)($|[?#])/i.test(src) },
        { type: "fetch", test: src => src.includes("#") },

      ];

      // Types that render a video player (native or iframe), as opposed to content. Also the types data-audio-description accepts as an alternate, described video.

      const dialogMediaTypes = ["youtube", "vimeo", "cloudflare", "brightcove", "video"];

      // Shared by the "video" case and the preload warmer below, so both agree on MIME type per file extension.

      const videoMimeTypes = { mp4: "video/mp4", webm: "video/webm", ogv: "video/ogg" };

      // Counter for a dialog id when there's no label to slugify.

      let dialogInstanceId = 0;

      const detectDialogType = (src) => {

        return dialogTypeDetectors.find(({ test }) => test(src))?.type ?? "element";

      };

      // data-labelledby only counts as an accessible name if it resolves to a real id on the page; a dangling reference is treated as never authored.

      const hasResolvableLabelledby = (labelledby) => Boolean(labelledby && document.getElementById(labelledby));

      // Timestamp of the last dialog close, used by the click handler below. Works around a Chrome/Firefox bug, not our markup: https://issues.chromium.org/issues/425579196
      // and https://github.com/mdn/browser-compat-data/issues/30474. Safe to leave; dormant once both ship.

      let dialogLastClosedAt = 0;

      const destroyDialog = (dialog) => {

        // Escape/light-dismiss fires "cancel" first (calling this directly), then dialog.close() fires "close" (calling this again); this guard makes the
        // second call a no-op. command="close" only ever fires "close" once.

        if (dialog.dialogDestroyed) return;

        dialog.dialogDestroyed = true;
        dialogLastClosedAt = Date.now();

        // Let an add-on (e.g. Able Player) tear down anything it set up, before the media below is paused and removed.

        dialog.dialogTrigger?.dispatchEvent(new CustomEvent("dialog:close", { bubbles: true, detail: { dialog } }));

        // Pause HTML5 video and reset.

        dialog.querySelectorAll("video").forEach(video => {

          video.pause();
          video.currentTime = 0;

          // Stop any in-progress audio-description narration.

          Array.from(video.textTracks).forEach(track => {

            if (track.kind === "descriptions") {

              track.oncuechange = null;
              track.mode = "disabled";

            }

          });

        });

        window.speechSynthesis?.cancel();

        // Restore body scroll. Native dialogs don't lock it themselves (unlike focus/inertness, free via top-layer), so we set/restore it ourselves.

        document.body.style.overflow = dialog.dialogPreviousBodyOverflow;

        if (dialog.dialogClassic) {

          // Classic (non-native) teardown: undo everything openClassicDialog set up (no native close() to do it for us).

          document.removeEventListener("keydown", dialog.dialogKeydownHandler);

          dialog.dialogInertedSiblings?.forEach(el => el.removeAttribute("inert"));

          dialog.dialogBackdrop?.remove();

          dialog.removeAttribute(dialogDataOpenState);

          dialog.dialogTriggerElement?.focus();

        } else {

          dialog.close();

        }

        // Wait for the close transition before removing the element, or it's torn out before the browser can animate it. A timeout backs up transitionend,
        // since discrete transitions (display/overlay) can fail to fire it.

        let removed = false;

        const finalizeRemoval = () => {

          if (removed) return;

          removed = true;

          // Reset iframe src to stop YouTube/Vimeo. Held off until now so the frame fades out with the dialog instead of blanking to black.

          dialog.querySelectorAll("iframe").forEach(iframe => {

            iframe.src = "";

          });

          // Restore moved-in source elements only once the dialog leaves the DOM; doing it earlier would pull content out mid-transition.

          dialog.dialogRestoreCallbacks?.forEach(restore => restore());

          dialog.remove();

        };

        dialog.addEventListener("transitionend", finalizeRemoval, { once: true });

        const transitionMs = parseFloat(getComputedStyle(dialog).transitionDuration) * 1000;

        setTimeout(finalizeRemoval, (Number.isFinite(transitionMs) ? transitionMs : 0) + 100);

      };

      // data-aria-dialog fallback: everything showModal() gives for free (positioning aside, handled in CSS), a plain role="dialog" div needs by
      // hand: backdrop, inertness (traps focus), scroll lock, Escape, focus return.

      const openClassicDialog = (dialog, triggerElement, focusTarget) => {

        const backdrop = document.createElement("div");

        backdrop.className = dialogBackdropClassName;

        document.body.append(backdrop, dialog);

        const invertedSiblings = Array.from(document.body.children).filter(el => el !== dialog && el !== backdrop);

        invertedSiblings.forEach(el => el.setAttribute("inert", ""));

        dialog.dialogClassic = true;
        dialog.dialogBackdrop = backdrop;
        dialog.dialogInertedSiblings = invertedSiblings;
        dialog.dialogTriggerElement = triggerElement;
        dialog.dialogPreviousBodyOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        backdrop.addEventListener("click", () => destroyDialog(dialog));

        dialog.dialogKeydownHandler = (e) => {

          if (e.key === "Escape") destroyDialog(dialog);

        };

        document.addEventListener("keydown", dialog.dialogKeydownHandler);

        dialog.setAttribute(dialogDataOpenState, "");

        (focusTarget || dialog).focus();

      };

      // Moves a hidden source element's children (not the element itself, so its id/styling stay behind) into the dialog. Returns a fragment plus a restore function.

      const moveContentIntoDialog = (el) => {

        const children = Array.from(el.childNodes);
        const fragment = document.createDocumentFragment();

        fragment.append(...children);

        return { fragment, restore: () => el.append(...children) };

      };

      // Reads label/srclang/default off a track URL's own query string, for setups where only a single src can be authored, e.g. "video.vtt?label=English&srclang=en&default".
      // "default" is presence-only, like every other boolean attribute here. Returns the src with these three keys stripped so they don't leak into the VTT request.

      const parseTrackUrlMetadata = (src) => {

        const url = new URL(src);
        const params = url.searchParams;

        const label = params.get("label") ?? undefined;
        const srclang = params.get("srclang") ?? undefined;
        const isDefault = params.has("default");

        params.delete("label");
        params.delete("srclang");
        params.delete("default");

        return { src: url.toString(), label, srclang, isDefault };

      };

      // Parses a "src, label, srclang, default; ..." caption string into track descriptors, or a bare src URL carrying that metadata as query params.

      const parseCaptions = (value) => {

        return value.split(";").map(track => track.trim()).filter(Boolean).map(track => {

          let [trackSrc, trackLabel, srclang, defaultFlag] = track.split(",").map(field => field.trim());
          let isDefault = defaultFlag?.toLowerCase() === "default";

          if (trackLabel === undefined) ({ src: trackSrc, label: trackLabel, srclang, isDefault } = parseTrackUrlMetadata(trackSrc));

          return { src: trackSrc, label: trackLabel, srclang, default: isDefault };

        });

      };

      // Parses a single "src, label, srclang" description string into a track descriptor, or a bare src URL carrying that metadata as query params.

      const parseDescription = (value) => {

        let [trackSrc, trackLabel, srclang] = value.split(",").map(field => field.trim());

        if (trackLabel === undefined) ({ src: trackSrc, label: trackLabel, srclang } = parseTrackUrlMetadata(trackSrc));

        return { src: trackSrc, label: trackLabel, srclang };

      };

      // data-audio-description doubles as a pointer to a separately produced, audio-described video: anything that isn't a .vtt track and resolves to a
      // media type is swapped in for the original, rather than speech-synthesized. Returns that video's type and src, or null for the .vtt mode.

      const getDescriptionMedia = (description) => {

        if (!description) return null;

        const descriptionSrc = description.split(",")[0].trim().replace(/&amp;/g, "&");

        if (/\.vtt($|[?#])/i.test(descriptionSrc)) return null;

        const descriptionType = detectDialogType(descriptionSrc);

        return dialogMediaTypes.includes(descriptionType) ? { type: descriptionType, src: descriptionSrc } : null;

      };

      // Turn heading text into a URL-safe slug for use as an id.

      const slugify = (value) => {

        return value.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");

      };

      // EXPERIMENTAL (data-dynamic-label): looks up a YouTube/Vimeo title via oEmbed for the dialog/heading/alt text when no data-label is authored; falls back to "Video Player".

      const fetchDynamicVideoTitle = async (type, src) => {

        try {

          const oembedUrl = type === "youtube"? `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${new URL(src).pathname.split("/").pop()}`)}&format=json`: `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(src)}`;

          const response = await fetch(oembedUrl);

          if (!response.ok) return dialogVideoFallbackLabel;

          const data = await response.json();

          return data.title || dialogVideoFallbackLabel;

        } catch {

          return dialogVideoFallbackLabel;

        }

      };

      // oEmbed has no "is this a Short" field, but a /shorts/ URL reports true (portrait) dimensions, while /watch?v= reports the wrong (landscape) size
      // for the same video. /shorts/ is safe to use unconditionally (non-Shorts still report correctly). Sets data-youtube-shorts for CSS; fails silently.

      const flagYoutubeShorts = async (dialog, src) => {

        try {

          const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/shorts/${new URL(src).pathname.split("/").pop()}`)}&format=json`;
          const response = await fetch(oembedUrl);

          if (!response.ok) return;

          const data = await response.json();

          if (data.height > data.width) dialog.setAttribute(dialogDataYoutubeShorts, "");

        } catch {}

      };

      // Fetches a same-domain page and returns the children of the element matching its #fragment id. Shared by data-transcript-fetch and a data-src #fragment.

      const fetchRemoteFragment = async (url) => {

        const [path, id] = url.split("#");

        const response = await fetch(path);

        if (!response.ok || !id) return null;

        const html = await response.text();
        const fragmentDoc = new DOMParser().parseFromString(html, "text/html");
        const el = fragmentDoc.getElementById(id);

        return el ? Array.from(el.childNodes, node => document.importNode(node, true)) : null;

      };

      // Make the transcript region a tab stop only when it has no focusable link of its own; otherwise keep it script-focusable, since the transcript button
      // moves focus here when the panel opens.

      const applyTranscriptTabindex = (transcriptTarget) => {

        transcriptTarget.setAttribute("tabindex", transcriptTarget.querySelector("a") ? "-1" : "0");

      };

      // Loads a transcript (in-page element or fetched fragment) into a target node once; only the source's contents are copied, not the element itself.

      const loadTranscriptOnce = (transcriptTarget, { transcriptFragment, transcriptFetch }) => {

        if (transcriptFragment) {

          const transcriptEl = document.getElementById(transcriptFragment);

          if (transcriptEl) {

            transcriptTarget.append(...Array.from(transcriptEl.childNodes, node => node.cloneNode(true)));

          } else {

            console.error(`Dialog transcript element with id "${transcriptFragment}" not found.`);

          }

          applyTranscriptTabindex(transcriptTarget);

          return;

        }

        const placeholder = document.createElement("p");

        placeholder.textContent = dialogLoadingContentLabel;

        transcriptTarget.append(placeholder);

        applyTranscriptTabindex(transcriptTarget);

        fetchRemoteFragment(transcriptFetch).then(nodes => {

          if (nodes) {

            placeholder.replaceWith(...nodes);

          } else {

            placeholder.textContent = dialogTranscriptNotFoundLabel;
            console.error(`Dialog transcript URL "${transcriptFetch}" did not resolve to a matching element.`);

          }

          applyTranscriptTabindex(transcriptTarget);

        }).catch(() => {

          placeholder.textContent = dialogTranscriptFailedLabel;
          console.error(`Dialog transcript URL "${transcriptFetch}" failed to load.`);

          applyTranscriptTabindex(transcriptTarget);

        });

      };

      // Builds a video player for any media type: a native <video> for "video", an iframe for the rest. autoplay only applies to a native video swapped in
      // after open (openDialog plays the first one itself); startAt resumes from a known position, where the player supports it.

      // Language code used to turn on Vimeo and Cloudflare captions by default: the page's primary language subtag (e.g. "en" from "en-US").

      const dialogCaptionLanguage = () => (document.documentElement.lang || "en").split("-")[0].toLowerCase();

      const createMediaElement = (type, src, { caption, description, poster, disableAutoplay, disableAutoCaptions, autoplay, startAt = 0 } = {}) => {

        const startSeconds = Math.floor(startAt);

        if (type === "video") {

          const video = document.createElement("video");

          video.controls = true;
          video.crossOrigin = "anonymous";

          if (poster) video.poster = poster;

          const source = document.createElement("source");
          const extension = src.match(/\.(mp4|webm|ogv)($|[?#])/i)?.[1].toLowerCase();

          source.src = src;
          source.type = videoMimeTypes[extension] ?? "video/mp4";

          video.append(source);

          if (caption) {

            parseCaptions(caption).forEach(({ src: trackSrc, label: trackLabel, srclang, default: isDefault }) => {

              const track = document.createElement("track");

              track.kind = "captions";
              track.src = trackSrc;
              track.label = trackLabel;
              track.srclang = srclang;
              track.default = isDefault;

              video.append(track);

            });

          }

          if (description) {

            const { src: trackSrc, label: trackLabel, srclang } = parseDescription(description);

            const track = document.createElement("track");

            track.kind = "descriptions";
            track.src = trackSrc;
            track.label = trackLabel;
            track.srclang = srclang;

            video.append(track);

          }

          if (startAt) video.addEventListener("loadedmetadata", () => { video.currentTime = startAt; }, { once: true });

          // An explicit play() rather than the autoplay attribute: it runs inside the click that asked for it, and doesn't wait on the browser buffering
          // "enough" data first.

          if (autoplay) video.play().catch(() => {});

          return video;

        }

        const iframe = document.createElement("iframe");

        switch (type) {

          case "youtube": {

            // Some videos (Shorts among others) ignore youtube.com's passive autoplay=1 and show a "Watch on YouTube" card instead of playing, even though the
            // same video autoplays fine elsewhere. youtube-nocookie.com honors an explicit IFrame API play command where youtube.com doesn't, so normalize
            // to it and request playback once the player's loaded.

            iframe.src = `https://www.youtube-nocookie.com${new URL(src).pathname}?${disableAutoCaptions ? "" : "cc_load_policy=1&"}fs=1&rel=0&enablejsapi=1${startSeconds ? `&start=${startSeconds}` : ""}`;
            iframe.allow = "autoplay; fullscreen";

            // Leaving out cc_load_policy isn't enough: YouTube can still turn its closed captions on (e.g. for the video's language), even with
            // cc_load_policy=0. So once playback first starts, unload the player's captions module. This only happens once, so the viewer can still turn
            // captions on with the player's CC button.

            if (disableAutoCaptions) {

              const youtubeOrigin = new URL(iframe.src).origin;

              let loaded = false;

              const onYoutubeMessage = (event) => {

                if (loaded && !iframe.isConnected) return window.removeEventListener("message", onYoutubeMessage);

                if (event.source !== iframe.contentWindow) return;

                let data;

                try { data = JSON.parse(event.data); } catch { return; }

                const playing = (data.event === "onStateChange" && data.info === 1) || (data.event === "infoDelivery" && data.info?.playerState === 1);

                if (!playing) return;

                iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func: "unloadModule", args: ["captions"] }), youtubeOrigin);

                window.removeEventListener("message", onYoutubeMessage);

              };

              window.addEventListener("message", onYoutubeMessage);

              iframe.addEventListener("load", () => {

                loaded = true;

                iframe.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), youtubeOrigin);
                iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func: "addEventListener", args: ["onStateChange"] }), youtubeOrigin);

              });

            }

            if (!disableAutoplay) {

              iframe.addEventListener("load", () => {

                iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: "" }), new URL(iframe.src).origin);

              });

            }

            break;

          }

          case "vimeo": {

            const vimeoSrc = new URL(src);

            // An inline autoplay param (already in data-src) wins; only set ours if the author didn't specify one.

            if (!vimeoSrc.searchParams.has("autoplay")) vimeoSrc.searchParams.set("autoplay", disableAutoplay ? "0" : "1");

            // Turn captions on by default, matching YouTube's cc_load_policy. Vimeo needs a language code rather than an on/off flag, so use the page's own
            // language. An inline texttrack param wins; if the video has no track in that language, Vimeo ignores it.

            if (!disableAutoCaptions && !vimeoSrc.searchParams.has("texttrack")) vimeoSrc.searchParams.set("texttrack", dialogCaptionLanguage());

            if (startSeconds) vimeoSrc.hash = `t=${startSeconds}s`;

            iframe.src = vimeoSrc.toString();
            iframe.allow = "autoplay; fullscreen";
            iframe.allowFullscreen = true;

            break;

          }

          case "cloudflare": {

            // Unlike YouTube/Vimeo above, a Cloudflare Stream src often already has a query string, so autoplay must be joined with "&" rather than "?".

            const separator = src.includes("?") ? "&" : "?";

            // Turn captions on by default, as with Vimeo above. An inline defaultTextTrack param wins.

            const captionParam = disableAutoCaptions || /[?&]defaultTextTrack=/.test(src) ? "" : `&defaultTextTrack=${dialogCaptionLanguage()}`;

            iframe.src = `${src}${separator}autoplay=${disableAutoplay ? "false" : "true"}${captionParam}`;
            iframe.allow = "accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen";
            iframe.allowFullscreen = true;

            break;

          }

          case "brightcove": {

            // Same reasoning as Cloudflare. "any" attempts autoplay with sound, falling back to muted only if blocked; the closest match available here.

            const separator = src.includes("?") ? "&" : "?";

            iframe.src = disableAutoplay ? src : `${src}${separator}autoplay=any`;
            iframe.allow = "encrypted-media; autoplay; fullscreen";
            iframe.allowFullscreen = true;

            break;

          }

        }

        return iframe;

      };

      const createAudioDescriptionButton = () => {

        const audioDescBtn = document.createElement("button");

        audioDescBtn.setAttribute("aria-label", dialogAudioDescriptionLabel);
        audioDescBtn.className = `${dialogControlsBtnClassName} ${dialogControlsAudioDescriptionClassName}`;
        audioDescBtn.setAttribute("aria-pressed", "false");

        return audioDescBtn;

      };

      // Wires the audio-description toggle: speech-synthesizes cues, pausing/resuming the video.

      const attachAudioDescription = (video, controls) => {

        const audioDescBtn = createAudioDescriptionButton();

        audioDescBtn.addEventListener("click", () => {

          const descTrack = Array.from(video.textTracks).find(t => t.kind === "descriptions");

          if (!descTrack) return;

          const isPressed = audioDescBtn.getAttribute("aria-pressed") === "true";

          if (!isPressed) {

            audioDescBtn.setAttribute("aria-pressed", "true");

            descTrack.mode = "hidden";

            descTrack.oncuechange = () => {

              const currentCue = descTrack.activeCues[0];

              if (currentCue && !video.paused && !video.seeking) {

                const utterance = new SpeechSynthesisUtterance(currentCue.getCueAsHTML().textContent);

                video.pause();

                utterance.onend = () => {

                  if (video.isConnected) video.play();

                };

                window.speechSynthesis.speak(utterance);

              }

            };

          } else {

            audioDescBtn.setAttribute("aria-pressed", "false");

            descTrack.oncuechange = null;
            descTrack.mode = "disabled";

            window.speechSynthesis.cancel();

            video.play();

          }

        });

        controls.append(audioDescBtn);

      };

      // Builds the full dialog structure (header/controls, transcript panel, asset), shared by video/youtube/vimeo (hasContent false) and element/iframe/fetch/fallback (hasContent true).

      // closeLabel has no default here: some minifiers mishandle a destructured default that refers to an outer-scope variable, renaming the declaration but
      // missing the reference. The fallback to dialogCloseLabel is applied in the function body instead, where minifiers reliably rename references.

      const buildMediaDialog = (assetContent, { heading, label, labelledby, ariaDescription, hasDescription, createVersion, transcriptFragment, transcriptFetch, classic, hasContent = false, hasIframe = false, closeLabel, customClass, restoreCallbacks = [] }) => {

        const titleText = label || dialogVideoLabel;
        const baseId = label ? slugify(label) : `dialog-${++dialogInstanceId}`;

        // Class and accessible name for a video player; the described version's name says so, to tell the two apart.

        const applyMediaAttributes = (media, described = false) => {

          const mediaName = `${titleText}${described ? `, ${dialogAudioDescriptionLabel}` : ""} ${dialogVideoSuffixLabel}`;

          media.classList.add(dialogMediaClassName);

          if (media.tagName === "VIDEO") {

            media.setAttribute("aria-label", mediaName);

          } else {

            media.title = mediaName;

          }

        };

        const dialog = document.createElement(classic ? "div" : "dialog");

        dialog.className = dialogClassName;
        dialog.id = baseId;

        if (customClass) dialog.classList.add(...customClass.split(/\s+/));

        if (classic) {

          dialog.setAttribute("role", "dialog");
          dialog.setAttribute("aria-modal", "true");

          // No tabindex here: we never focus the dialog itself, only content inside it (the close button, typically).

        } else {

          dialog.setAttribute("closedby", "any");

        }

        let h1;

        if (heading) {

          dialog.setAttribute(dialogDataHasHeading, "");

          h1 = document.createElement("h1");

          h1.id = `hdr-${baseId}`;
          h1.className = dialogHeadingClassName;
          h1.textContent = titleText;

        }

        if (labelledby) {

          dialog.setAttribute("aria-labelledby", labelledby);

        } else if (heading) {

          dialog.setAttribute("aria-labelledby", `hdr-${baseId}`);

        } else {

          dialog.setAttribute("aria-label", titleText);

        }

        const header = document.createElement("div");

        header.className = dialogHeaderClassName;

        const controls = document.createElement("div");

        controls.className = dialogControlsClassName;

        const closeBtn = document.createElement("button");

        closeBtn.setAttribute("aria-label", closeLabel || dialogCloseLabel);
        closeBtn.className = `${dialogControlsBtnClassName} ${dialogControlsCloseClassName}`;

        if (classic) {

          closeBtn.addEventListener("click", () => destroyDialog(dialog));

        } else {

          closeBtn.setAttribute("command", "close");
          closeBtn.setAttribute("commandfor", baseId);

          // command="close" drives this (not a click listener), so it shares the same close path as Escape/light-dismiss, via the "close" listener below.

        }

        // Close sits last in the controls, so mark it explicitly rather than relying on showModal() focusing the first focusable element.

        closeBtn.autofocus = true;

        const container = document.createElement("div");

        container.className = dialogContainerClassName;

        if (transcriptFragment || transcriptFetch) {

          const transcriptPanel = document.createElement("div");

          transcriptPanel.className = dialogTranscriptClassName;

          const h2 = document.createElement("h2");

          h2.id = `${baseId}--transcript`;
          h2.className = dialogTranscriptHeadingClassName;
          h2.textContent = dialogTranscriptHeadingLabel;

          const transcriptContent = document.createElement("div");

          transcriptContent.id = `${baseId}--transcript-content`;
          transcriptContent.className = dialogTranscriptContentClassName;
          transcriptContent.setAttribute("aria-labelledby", h2.id);
          transcriptContent.setAttribute("role", "region");

          transcriptPanel.append(h2, transcriptContent);
          container.append(transcriptPanel);

          // Loads the transcript now, while hidden, rather than on first toggle, so nothing new happens in the DOM when the user opens the panel.

          loadTranscriptOnce(transcriptContent, { transcriptFragment, transcriptFetch });

          const transcriptBtn = document.createElement("button");

          transcriptBtn.setAttribute("aria-label", dialogTranscriptButtonLabel);
          transcriptBtn.className = `${dialogControlsBtnClassName} ${dialogControlsTranscriptClassName}`;
          transcriptBtn.setAttribute("aria-expanded", "false");
          transcriptBtn.setAttribute("aria-controls", transcriptContent.id);

          transcriptBtn.addEventListener("click", () => {

            const isOpen = container.classList.toggle(dialogContainerOpenState);

            transcriptBtn.setAttribute("aria-expanded", String(isOpen));

            // The panel follows the media (and any third-party player controls) in tab order, so move focus straight to it on open.

            if (isOpen) transcriptContent.focus();

          });

          controls.append(transcriptBtn);

        }

        if (hasDescription && assetContent.tagName === "VIDEO") {

          attachAudioDescription(assetContent, controls);

        } else if (createVersion) {

          // Alternate-video mode: the same toggle swaps the player for a separately produced, audio-described video, and back again.

          const audioDescBtn = createAudioDescriptionButton();

          audioDescBtn.addEventListener("click", () => {

            const described = audioDescBtn.getAttribute("aria-pressed") !== "true";
            const current = asset.firstElementChild;
            const isVideo = current.tagName === "VIDEO";

            // A native video's position and play state carry over. An iframe player's can't be read, so the next version starts over and follows the
            // dialog's own autoplay setting.

            const next = createVersion(described, isVideo ? { startAt: current.currentTime, autoplay: !current.paused } : {});

            applyMediaAttributes(next, described);

            // Replaces the element rather than its src: the two versions can be different players, and an iframe src change adds a history entry.

            current.replaceWith(next);

            // A detached video keeps downloading until it's garbage collected; emptying it releases the connection for the version replacing it.

            if (isVideo) {

              current.pause();
              current.replaceChildren();
              current.load();

            }

            audioDescBtn.setAttribute("aria-pressed", String(described));

          });

          controls.append(audioDescBtn);

        }

        controls.append(closeBtn);

        if (h1) header.append(h1);

        header.append(controls);

        if (!hasContent) applyMediaAttributes(assetContent);

        const asset = document.createElement("div");

        asset.className = dialogAssetClassName;
        asset.append(assetContent);

        container.prepend(asset);

        dialog.append(header, container);

        // Only one dialog is ever open at a time, so a fixed id is fine here. Set via textContent (never innerHTML) since this is author-supplied text.

        if (ariaDescription) {

          const descriptionEl = document.createElement("div");

          descriptionEl.id = "dialog-description";
          descriptionEl.hidden = true;
          descriptionEl.textContent = ariaDescription;

          dialog.append(descriptionEl);

          dialog.setAttribute("aria-describedby", descriptionEl.id);

        }

        if (hasContent) dialog.setAttribute(dialogDataHasContent, "");
        if (hasIframe) dialog.setAttribute(dialogDataHasIframe, "");

        dialog.dialogRestoreCallbacks = restoreCallbacks;

        return dialog;

      };

      // Create and show dialog dynamically based on type.

      const openDialog = (type, src, { label, labelledby, ariaDescription, dynamicLabel, caption, description, heading, transcriptFragment, transcriptFetch, disableAutoplay, disableAutoCaptions, poster, customClass, classic, fullscreen, initialFocus, trigger } = {}) => {

        const triggerElement = document.activeElement;

        let dialog;

        // Set when an add-on (e.g. Able Player) has taken over the player, via the "dialog:media" event below.

        let addonMedia = false;

        // A "fetch" type's data-labelledby may reference an id not yet on the page; trust it as-is, aria-labelledby resolves once the fetch inserts the element.

        const labelledbyOk = hasResolvableLabelledby(labelledby) || (type === "fetch" && Boolean(labelledby));

        if (!label && !labelledbyOk && !dynamicLabel) {

          // Failsafe: never open a dialog with no accessible name. An in-progress data-dynamic-label lookup may have resolved label already; dynamicLabel
          // is still checked for types that lookup doesn't support. Only fires when none of data-label/labelledby/dynamic-label were authored: a dev mistake.

          const headingId = `hdr-${slugify(dialogMissingNameHeadingLabel)}`;

          const heading = document.createElement("h1");

          heading.id = headingId;
          heading.textContent = dialogMissingNameHeadingLabel;

          const message = document.createElement("p");

          message.textContent = dialogMissingNameMessageLabel;

          const contentNode = document.createDocumentFragment();

          contentNode.append(heading, message);

          dialog = buildMediaDialog(contentNode, { label: dialogMissingNameHeadingLabel, labelledby: headingId, ariaDescription, classic, hasContent: true, customClass });

        } else switch (type) {

          case "video":
          case "youtube":
          case "vimeo":
          case "cloudflare":
          case "brightcove": {

            const descriptionMedia = getDescriptionMedia(description);

            // Give an add-on (e.g. dialog/ableplayer.js) the chance to provide its own player. It answers by setting detail.media and calling
            // preventDefault(), in which case Dialog's own player, transcript panel, and audio description button are left out, since the add-on's player
            // provides its own. Captions and descriptions are passed already parsed, so URL-parameter shorthands work the same in either player.

            const mediaEvent = new CustomEvent("dialog:media", {

              bubbles: true,
              cancelable: true,
              detail: {
                type,
                src,
                poster,
                disableAutoplay,
                disableAutoCaptions,
                captions: caption ? parseCaptions(caption) : [],
                descriptionTrack: description && !descriptionMedia ? parseDescription(description) : null,
                descriptionMedia,
                media: null
              }

            });

            if (trigger && !trigger.dispatchEvent(mediaEvent) && mediaEvent.detail.media) {

              addonMedia = true;

              dialog = buildMediaDialog(mediaEvent.detail.media, { heading, label, labelledby, ariaDescription, classic, customClass });

              break;

            }

            const media = createMediaElement(type, src, { caption, description: descriptionMedia ? null : description, poster, disableAutoplay, disableAutoCaptions });

            // Builds either version of the player for the audio-description toggle. Captions are reapplied to a described native video, so they only line
            // up if both cuts share the same timing.

            const createVersion = descriptionMedia && ((described, { startAt, autoplay = !disableAutoplay } = {}) => {

              const version = described ? descriptionMedia : { type, src };

              dialog.removeAttribute(dialogDataYoutubeShorts);

              if (version.type === "youtube") flagYoutubeShorts(dialog, version.src);

              return createMediaElement(version.type, version.src, { caption, poster, disableAutoplay: !autoplay, disableAutoCaptions, autoplay, startAt });

            });

            dialog = buildMediaDialog(media, { heading, label, labelledby, ariaDescription, hasDescription: Boolean(description) && !descriptionMedia, createVersion, transcriptFragment, transcriptFetch, classic, customClass });

            if (type === "youtube") flagYoutubeShorts(dialog, src);

            break;

          }

          case "iframe": {

            const iframe = document.createElement("iframe");

            iframe.src = src;
            iframe.title = label || dialogIframeFallbackLabel;
            iframe.classList.add(dialogMediaClassName);

            dialog = buildMediaDialog(iframe, { heading, label, labelledby, ariaDescription, transcriptFragment, transcriptFetch, classic, hasIframe: true, customClass });

            break;

          }

          case "fetch": {

            const placeholder = document.createElement("p");

            placeholder.textContent = dialogLoadingContentLabel;

            fetchRemoteFragment(src).then(nodes => {

              if (nodes) {

                placeholder.replaceWith(...nodes);

              } else {

                placeholder.textContent = dialogContentNotFoundLabel;
                console.error(`Dialog content URL "${src}" did not resolve to a matching element.`);

              }

            }).catch(() => {

              placeholder.textContent = dialogContentFailedLabel;
              console.error(`Dialog content URL "${src}" failed to load.`);

            });

            dialog = buildMediaDialog(placeholder, { heading, label, labelledby, ariaDescription, transcriptFragment, transcriptFetch, classic, hasContent: true, customClass });

            break;

          }

          case "element": {

            const el = document.getElementById(src);
            const restoreCallbacks = [];

            let contentNode;

            if (el) {

              const { fragment, restore } = moveContentIntoDialog(el);

              restoreCallbacks.push(restore);
              contentNode = fragment;

            } else {

              contentNode = document.createElement("p");
              contentNode.textContent = dialogContentNotFoundLabel;

            }

            dialog = buildMediaDialog(contentNode, { heading, label, labelledby, ariaDescription, transcriptFragment, transcriptFetch, classic, hasContent: true, customClass, restoreCallbacks });

            break;

          }

        }

        if (fullscreen) dialog.setAttribute(dialogDataFullscreen, "");

        // data-initial-focus overrides the default close-button focus with any CSS selector, resolved against the dialog's own contents. Falls back to the
        // default (close button for classic, native showModal() default otherwise) when absent, invalid, or not matching anything inside the dialog.

        let initialFocusTarget = null;

        if (initialFocus) {

          try {

            initialFocusTarget = dialog.querySelector(initialFocus);

            if (!initialFocusTarget) console.error(`Dialog data-initial-focus selector "${initialFocus}" did not match any element in the dialog.`);

          } catch {

            console.error(`Dialog data-initial-focus selector "${initialFocus}" is not a valid CSS selector.`);

          }

        }

        if (classic) {

          const focusTarget = initialFocusTarget || dialog.querySelector(`.${dialogControlsCloseClassName}`);

          openClassicDialog(dialog, triggerElement, focusTarget);

        } else {

          dialog.addEventListener("cancel", (e) => {

            e.preventDefault(); // Prevent default to avoid exception in some browsers.

            destroyDialog(dialog);

          });

          dialog.addEventListener("close", () => destroyDialog(dialog));

          document.body.appendChild(dialog);

          // showModal() traps focus and makes the background inert for free, but doesn't lock body scroll; do that ourselves, same as the classic fallback.

          dialog.dialogPreviousBodyOverflow = document.body.style.overflow;
          document.body.style.overflow = "hidden";

          dialog.showModal();

          initialFocusTarget?.focus();

        }

        // Let an add-on finish setting up its player, now that the dialog is in the DOM and open.

        dialog.dialogTrigger = trigger;

        trigger?.dispatchEvent(new CustomEvent("dialog:open", { bubbles: true, detail: { dialog } }));

        if (type === "video" && !disableAutoplay && !addonMedia) dialog.querySelector("video")?.play();

      };

      // Loop through and set up all dialog triggers on the page.

      dialogTriggers.forEach(trigger => {

        trigger.setAttribute("aria-haspopup", "dialog");

        // href only works on <a> triggers (data-src works on every other trigger, typically <button>). <a> triggers also need role="button" plus manual
        // Enter/Space handling, since only native <button> gets that for free.

        const isAnchor = trigger.tagName === "A";

        if (isAnchor) {

          trigger.setAttribute("role", "button");

          if (trigger.hasAttribute(dialogDataSrc)) {

            console.error("data-src is not supported on <a> dialog triggers; use href instead.", trigger);

          }

        } else if (trigger.hasAttribute("href")) {

          console.error("href is not supported on this dialog trigger; use data-src instead (href is only supported on <a> triggers).", trigger);

        }

        // Add play-button indicator, if requested.

        if (trigger.hasAttribute(dialogDataPlayButton)) {

          const playButton = document.createElement("span");

          playButton.className = dialogTriggerPlayClassName;
          playButton.setAttribute("aria-hidden", "true");

          trigger.append(playButton);

        }

        // Read trigger configuration from its data attributes.

        let label = trigger.getAttribute(dialogDataLabel);

        const labelledby = trigger.getAttribute(dialogDataLabelledby);
        const ariaDescription = trigger.getAttribute(dialogDataAriaDescription);
        const caption = trigger.getAttribute(dialogDataCaption);
        let description = trigger.getAttribute(dialogDataDescription);
        const heading = trigger.hasAttribute(dialogDataHeading);
        const transcriptFragment = trigger.getAttribute(dialogDataTranscriptFragment);
        let transcriptFetch = trigger.getAttribute(dialogDataTranscriptFetch);
        const disableAutoplay = trigger.hasAttribute(dialogDataDisableAutoplay) || prefersReducedMotion;
        const disableAutoCaptions = trigger.hasAttribute(dialogDataDisableAutoCaptions);
        const poster = trigger.getAttribute(dialogDataPoster);
        const customClass = trigger.getAttribute(dialogDataClass);
        const dynamicLabel = trigger.hasAttribute(dialogDataDynamicLabel);
        const classic = trigger.hasAttribute(dialogDataAriaDialog);
        const fullscreen = trigger.hasAttribute(dialogDataFullscreen);
        const initialFocus = trigger.getAttribute(dialogDataInitialFocus);
        const iframeSrc = trigger.getAttribute(dialogDataIframeSrc);
        const rawSrc = iframeSrc ?? (isAnchor ? trigger.getAttribute("href") : trigger.getAttribute(dialogDataSrc));

        // Defensive against CMS/template double-encoding query ampersands as &amp;. A literal &amp; is never valid otherwise, so this is safe to correct.

        let src = rawSrc?.replace(/&amp;/g, "&") ?? rawSrc;
        // Alternative to data-audio-description's described-video form, for any video type: a desc param on data-src's own query string. An explicit
        // attribute always wins, and desc is stripped from src either way so it never reaches the player. Stripped before the type is detected, or a
        // described video's URL (e.g. one containing "youtube") would be mistaken for the main video's type.

        if (!iframeSrc && src && /[?&]desc=/.test(src)) {

          try {

            const mediaSrcUrl = new URL(src);
            const descriptionParam = mediaSrcUrl.searchParams.get("desc");

            mediaSrcUrl.searchParams.delete("desc");

            if (dialogMediaTypes.includes(detectDialogType(mediaSrcUrl.toString()))) {

              src = mediaSrcUrl.toString();

              if (!description) description = descriptionParam;

            }

          } catch {}

        }

        const type = iframeSrc ? "iframe" : detectDialogType(src);

        // Alternative to data-transcript-fetch/data-audio-description, for self-hosted video: both can be folded into data-src's own query string (transcript, src,
        // label, srclang), with fragment standing in for a literal #fragment (avoids %23-encoding). An explicit attribute always wins; this is only a fallback,
        // and recognized keys are stripped from src before the actual video request.

        if (type === "video") {

          const videoSrcUrl = new URL(src);
          const videoSrcParams = videoSrcUrl.searchParams;

          if (!transcriptFetch && videoSrcParams.has("transcript")) {

            const path = videoSrcParams.get("transcript");
            const fragment = videoSrcParams.get("fragment");

            transcriptFetch = fragment ? `${path}#${fragment}` : path;

          }

          if (!description && videoSrcParams.has("src")) {

            description = [videoSrcParams.get("src"), videoSrcParams.get("label"), videoSrcParams.get("srclang")].filter(v => v != null).join(", ");

          }

          ["transcript", "fragment", "src", "label", "srclang"].forEach(key => videoSrcParams.delete(key));

          src = videoSrcUrl.toString();

        }

        // EXPERIMENTAL (data-dynamic-label): kicks off the oEmbed lookup on load; the click handler waits on this before opening the dialog.

        let dynamicLabelReady = Promise.resolve();

        if (dynamicLabel && (type === "youtube" || type === "vimeo")) {

          dynamicLabelReady = fetchDynamicVideoTitle(type, src).then(title => {

            label = title;

            const img = trigger.querySelector(`img[${dialogDataDynamicAlt}]`);

            if (img) img.alt = `${title} ${dialogVideoSuffixLabel}`;

          });

        }

        // Warn if no accessible name is set and none is coming async; a "fetch" type's data-labelledby is trusted here too (see openDialog).

        if (!dynamicLabel && !label && !hasResolvableLabelledby(labelledby) && !(type === "fetch" && labelledby)) {

          console.error("Dialog trigger is missing an accessible name. Add data-label, data-labelledby (pointing to an id that exists on the page), or data-dynamic-label.", trigger);

        }

        // Warn if a "video" type trigger has no captions configured.

        if (type === "video" && !caption) {

          console.warn(`Warning: Please ensure that your video ("${src}") has captions available. If there is no spoken dialogue in the video, captions are still required.`, trigger);

        }

        // Warms the network for self-hosted video on real intent signal, rather than an unconditional rel=preload or waiting for the click. Only "video"; other
        // types are third-party iframe pages. A plain fetch (not <link rel=preload>) warms the same cache entry without the Preload API ever tracking it,
        // so it never trips Chrome's "preloaded but not used" warning, even once the video is genuinely opened and played right after.

        if (type === "video") {

          let warmed = false;

          const warmVideoPreload = () => {

            if (warmed) return;

            warmed = true;

            // mode/credentials must match the <video>'s crossOrigin="anonymous" below, or the cache entry won't be reused.

            fetch(src, { mode: "cors", credentials: "omit" }).catch(() => {});

          };

          ["pointerenter", "focus", "touchstart"].forEach(evt => trigger.addEventListener(evt, warmVideoPreload, { once: true, passive: true }));

        }

        // Handle trigger click. Native Enter on <a> already fires a real click; preventDefault stops it from following href.

        trigger.addEventListener("click", (e) => {

          if (isAnchor) e.preventDefault();

          // On touch devices, a dismissing tap can both light-dismiss the dialog (closedby="any") and deliver a synthesized click to the same trigger,
          // reopening it. A known Chrome/Firefox bug (leaks through to whatever's underneath): https://issues.chromium.org/issues/425579196. Ignoring a
          // click right after close covers it; a real second tap is always well outside this window. Remove once browsers fix this.

          if (Date.now() - dialogLastClosedAt < 500) return;

          dynamicLabelReady.then(() => {

            openDialog(type, src, { label, labelledby, ariaDescription, dynamicLabel, caption, description, heading, transcriptFragment, transcriptFetch, disableAutoplay, disableAutoCaptions, poster, customClass, classic, fullscreen, initialFocus, trigger });

          });

        });

        // role="button" gets Enter for free (an <a> already fires a native click on Enter), but not Space; wire that up per the ARIA APG button pattern.

        if (isAnchor) {

          trigger.addEventListener("keydown", (e) => {

            if (e.key !== " ") return;

            e.preventDefault();
            trigger.click();

          });

        }

      });

    });

  };

  initDialog();

})();
