document.addEventListener("DOMContentLoaded", () => {
    const input = document.querySelector("#input");
    const filterForm = document.getElementById("ao3-filters");
    const sortSelect = document.getElementById("sort-select");
    const shows = Array.from(document.querySelectorAll(".show"));


    const showParent = shows.length > 0 ? shows[0].parentNode : null;
    const showAnchor = shows.length > 0 ? shows[0].nextSibling : null;
    


    // time time
    function getTimestamp(show) {
        const dateStr = show.dataset.date;
        if (dateStr) {
            const parsed = Date.parse(dateStr);
            if (!isNaN(parsed)) return parsed;
        }
        const yearStr = show.dataset.year;
        return yearStr ? Date.parse(`${yearStr}-01-01`) : 0;
    }

    // sort by newest/oldest filter
    function sortShows() {
        if (!showParent || shows.length === 0) return;

        const sortBy = sortSelect ? sortSelect.value : "oldest";

        shows.sort((a, b) => {
            if (sortBy === "newest") {
                return getTimestamp(b) - getTimestamp(a);
            }
            if (sortBy === "title") {
                const titleA = (a.querySelector("h4")?.textContent || "").trim();
                const titleB = (b.querySelector("h4")?.textContent || "").trim();
                return titleA.localeCompare(titleB);
            }
            return getTimestamp(a) - getTimestamp(b);
        });
        const fragment = document.createDocumentFragment();
        shows.forEach(show => fragment.appendChild(show));
        showParent.insertBefore(fragment, showAnchor);
    }

// run immediately
    sortShows();

    const CHARACTER_MAP = {
        rabbit:     { label: "Rabbit",     cls: "rabbitbox" },
        spine:      { label: "The Spine",  cls: "spinebox" },
        hatchworth: { label: "Hatchworth", cls: "hatchybox" },
        upgrade:    { label: "Upgrade",    cls: "upgradebox" },
        jon:        { label: "The Jon",    cls: "jonbox" },
        zero:       { label: "Zero",       cls: "zerobox" },
        toast:      { label: "Toast",      cls: "toastbox" }
    };

    const HUMAN_MAP = {
        chelsea: { label: "Chelsea",      cls: "humanbox" },
        camille: { label: "Camille",      cls: "humanbox" },
        gabi:    { label: "Gabi",         cls: "humanbox" },
        matt:    { label: "Matt Smith",   cls: "humanbox" },
        sam:     { label: "Sam",          cls: "humanbox" },
        lacey:   { label: "Lacey",        cls: "humanbox" },
        astrud:  { label: "Astrud",       cls: "humanbox" },
        davey:   { label: "Davey",        cls: "humanbox" },
        michael: { label: "Michael Reed", cls: "humanbox" }
    };

    const BITS_MAP = {
        girl: { label: "Robot That Looks Like a Girl",   cls: "bit-tag",   desc:"Someone says 'fellas'. Upgrade is offended and one of the other robots says 'okay, robot that looks like a girl.'"},
        knife: { label: "Mack the Knife",   cls: "bit-tag",   desc:"The Spine attempts to play Bobby Darin's hit tune 'Mack the Knife', while his siblings insist on singing the McDonald's parody of the song."},
        battlebots: { label: "Rock 'Em Sock 'Em Robots",   cls: "bit-tag",   desc:"Two of the robots beat each other up, sometimes controlled by the Walter Workers. The Spine always loses."},
        diamonds: { label: "Beating the Spine",   cls: "bit-tag",   desc:"The Spine shuts down. His siblings try to fix him by beating him up. The Walter Workers come fix the situation."},
        love: { label: "Song About Love",   cls: "bit-tag",   desc:"The robots riff on different reasons they should sing a song about love."},
        ww: { label: "Walter Worker Maintenance",   cls: "bit-tag",   desc:"The Walter Workers come to fix the robots who have shut down, usually hitting one of them with a wrench or moving them into silly positions."},
        wwremote: { label: "Stealing Chelsea's Master Remote",   cls: "bit-tag",   desc:"Walter Worker Chelsea's master remote gets stolen by Zero and used to make his siblings do funny bits."},
        strawb:  { label: "Strawberry Fairs Forever",   cls: "bit-tag",   desc:"The robots talk about the New Pennsyltucky world's fair and then sing line from The Beatles' 'Strawberry Fields Forever.'"},
        zeroshutdown: { label: "Zero Breaks Down",   cls: "bit-tag",   desc:""},
        wildwest: { label: "Wild West / AEH Intro",   cls: "bit-tag",   desc:"The Spine REALLY likes the wild west."},
        hat: { label: "What if you don't have a hat?",   cls: "bit-tag",   desc:"The Spine tells everyone to do a cool fake hat trick. One of his siblings is concerned."},
        umbrella: { label: "Rabbit's Umbrella",   cls: "bit-tag",   desc:"broken umbrella since 2010 or whatever"},

    };

    
function normalizeSongKey(str) {
    return (str || "")
        .toLowerCase()
        .replace(/[\u2018\u2019]/g, "'") 
        .replace(/\s+/g, " ")
        .trim();
}

      const KEY_TO_LABEL = {};
    [CHARACTER_MAP, HUMAN_MAP, BITS_MAP].forEach(map => {
        Object.entries(map).forEach(([key, info]) => {
            KEY_TO_LABEL[key.toLowerCase()] = info.label;
        });
    });


    function getDisplayTitle(rawStr) {
        const clean = rawStr.trim();
        return KEY_TO_LABEL[clean.toLowerCase()] || clean;
    }

    function makeBadge(text, extraClass, tagValue) {
        const span = document.createElement("span");
        span.className = `badge ${extraClass}`;
        span.dataset.tag = (tagValue || text).toLowerCase().trim();
        span.textContent = text;
    
        return span;
    }

    function buildSidebarFilters() {
        if (!filterForm) return;


        const splitAttr = (str, type) => {
            if (!str) return [];
            if (type === "location") {
                return str.split(/[;|]/).map(s => s.trim()).filter(Boolean);
            }
            return str.split(",").map(s => s.trim()).filter(Boolean);
        };

        const MAP_LOOKUP = {
            character: CHARACTER_MAP,
            humans:    HUMAN_MAP,
            bits:      BITS_MAP
        };

        filterForm.querySelectorAll(".filter-options[data-filter-type]").forEach(container => {
            const type = container.dataset.filterType;
            const uniqueItems = new Map();

            shows.forEach(show => {
                const values = splitAttr(show.dataset[type], type);
                values.forEach(rawVal => {
                    const key = rawVal.toLowerCase();
                    if (!uniqueItems.has(key)) {
                        const mapped = MAP_LOOKUP[type]?.[key];
                        uniqueItems.set(key, mapped ? mapped.label : rawVal);
                    }
                });
            });
            let entries = Array.from(uniqueItems.entries());
            if (type === "character") {
                // Keep exact CHARACTER_MAP order --> birth order for the robots
                const order = Object.keys(CHARACTER_MAP);
                entries.sort((a, b) => {
                    const idxA = order.indexOf(a[0]);
                    const idxB = order.indexOf(b[0]);
                    return (idxA === -1 ? Infinity : idxA) - (idxB === -1 ? Infinity : idxB);
                });
            } else if (type === "year") {

                // chrono timeline
                entries.sort((a, b) => a[0].localeCompare(b[0]));
            } else {
                entries.sort((a, b) => a[1].localeCompare(b[1]));
            }

// checkboxes
            container.innerHTML = "";
            entries.forEach(([key, label]) => {
                const lbl = document.createElement("label");
                const cb = document.createElement("input");
                cb.type = "checkbox";
                cb.name = type;
                cb.value = key;

                lbl.appendChild(cb);
                lbl.appendChild(document.createTextNode(` ${label}`));
                container.appendChild(lbl);
            });
        });
    }

    buildSidebarFilters();


// tag groups
    shows.forEach(show => {
        const splitList = str => (str || "").split(",").map(s => s.trim()).filter(Boolean);

        const charOrder = Object.keys(CHARACTER_MAP);
        const chars = splitList(show.dataset.character).sort((a, b) => {
            const indexA = charOrder.indexOf(a.toLowerCase());
            const indexB = charOrder.indexOf(b.toLowerCase());

            // unlisted character falls to end
            return (indexA === -1 ? Infinity : indexA) - (indexB === -1 ? Infinity : indexB);
        });

        const humans = splitList(show.dataset.humans);
        if (chars.length || humans.length) {
            const group = document.createElement("div");
            group.className = "tag-group";

            chars.forEach(key => {
                const info = CHARACTER_MAP[key.toLowerCase()] || { label: key, cls: "" };
                group.appendChild(makeBadge(info.label, info.cls, key));
            });

            if (chars.length && humans.length) group.appendChild(document.createElement("br"));

            humans.forEach(key => {
                const info = HUMAN_MAP[key.toLowerCase()] || { label: key, cls: "humanbox" };
                group.appendChild(makeBadge(info.label, info.cls, key));
            });

            if (chars.length && humans.length) group.appendChild(document.createElement("br"));
            show.appendChild(group);
        }

       
    
// location date year
       const locs = (show.dataset.location || "").split(/[;|]/).map(s => s.trim()).filter(Boolean);
        const years = splitList(show.dataset.year);
        const fullDate = (show.dataset.date || "").trim();

        if (locs.length || years.length || fullDate) {
            const group = document.createElement("div");
            group.className = "tag-group";
            locs.forEach(loc => group.appendChild(makeBadge(`📍 ${loc}`, "location-tag", loc)));

            if (fullDate) {
                let displayDate = fullDate;

                // Only parse with Date() if there are no '?' wildcards
                if (!fullDate.includes("?")) {
                    const parsed = new Date(fullDate + "T00:00:00");
                    if (!isNaN(parsed)) {
                        displayDate = parsed.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric"
                        });
                    }
                }

                const searchableTag = years[0] || fullDate;
                group.appendChild(makeBadge(`🗓 ${displayDate}`, "year-tag", searchableTag));
            } else {
                years.forEach(yr => group.appendChild(makeBadge(`🗓 ${yr}`, "year-tag", yr)));
            }

            show.appendChild(group);
        }

                


        // songs
        const songs = splitList(show.dataset.songs);
        if (songs.length) {
            const group = document.createElement("div");
            group.className = "tag-group";
            const hiddenBadges = [];

            songs.forEach((song, index) => {
                const badge = makeBadge(`♫ ${song}`, "song-tag", song);
                if (index >= 3) {
                    badge.style.display = "none";
                    hiddenBadges.push(badge);
                }
                group.appendChild(badge);
            });

            if (hiddenBadges.length > 0) {
                const moreBtn = document.createElement("span");
                moreBtn.className = "badge song-tag more-songs-btn";
                moreBtn.textContent = `... (+${hiddenBadges.length} more)`;
                moreBtn.title = "Click to show all songs";
                moreBtn.style.cursor = "pointer";

                moreBtn.addEventListener("click", (e) => {
                    e.stopPropagation(); 
                    hiddenBadges.forEach(b => b.style.display = "");
                    moreBtn.remove();
                });

                group.appendChild(moreBtn);
            }

            show.appendChild(group);
        }
    });

    if (!input || typeof tagJS === "undefined") return;
    const test = new tagJS(input, {
        modifiers: ["@", "#"]
    });

    // Build reverse map: "the jon" -> "jon", "walter worker maintenance" -> "ww"
    const LABEL_TO_KEY = {};
    Object.entries(KEY_TO_LABEL).forEach(([key, label]) => {
        LABEL_TO_KEY[label.toLowerCase()] = key;
    });

    // normalization of any tag ("#The Jon", "The Jon", "#jon", "jon") -> lowercase key ("jon")
    function normalizeTag(raw) {
        const clean = raw.replace(/^[@#]+/, "").trim().toLowerCase();
        return LABEL_TO_KEY[clean] || clean;
    }

    // tag display fix
    const originalAddTag = test.addTag.bind(test);
    test.addTag = function (tagText, modifier, props) {
        const clean = tagText.replace(/^[@#]+/, "").trim();
        const displayTitle = getDisplayTitle(clean);

        // no duplicate tags
        const alreadyExists = test.tags.some(
            t => normalizeTag(t[0]) === normalizeTag(displayTitle)
        );
        if (alreadyExists) return;

        originalAddTag(displayTitle, modifier, props);

        const lastTagEl = input.querySelector(`#tag_${test.tags.length - 1}`);
        const delBtn = lastTagEl?.querySelector(".tagDelButton");
        if (delBtn) {
            delBtn.onclick = () => {
                const idx = test.tags.findIndex(
                    t => normalizeTag(t[0]) === normalizeTag(displayTitle)
                );
                if (idx !== -1) test.removeTag(idx);
                Array.from(input.querySelectorAll(".tag")).forEach((el, i) => {
                    el.id = `tag_${i}`;
                    const ed = el.querySelector("[id$='_editor']");
                    if (ed) ed.id = `tag_${i}_editor`;
                });
                test.tagsids = [
                    ...test.tags.map((_, i) => `tag_${i}`),
                    test.inputDivId
                ];
                filterShows();
            };
        }
    };

    // pulls together filter functions (Tag.js tags + clicked badges + AO3 checkboxes)
    function filterShows() {
        // Every active tag is normalized to its key ("The Jon" -> "jon")
        const activeKeys = test.tags.map(tag => normalizeTag(tag[0]));
        const checkedBoxes = filterForm
            ? Array.from(filterForm.querySelectorAll("input[type='checkbox']:checked"))
            : [];

        shows.forEach(show => {
            const attrText = [
                show.getAttribute("data-character"),
                show.getAttribute("data-humans"),
                show.getAttribute("data-location"),
                show.getAttribute("data-year"),
                show.getAttribute("data-date"),
                show.getAttribute("data-songs"),
                show.getAttribute("data-bits"),
                show.getAttribute("data-tags")
            ].filter(Boolean).join(" ");

            const badgeText = Array.from(show.querySelectorAll(".badge:not(.more-songs-btn)"))
                .map(b => `${b.getAttribute("data-tag") || ""} ${b.textContent}`)
                .join(" ");

            const allShowText = (attrText + " " + badgeText).toLowerCase();

            const matchesTags = activeKeys.length === 0 || activeKeys.every(key => allShowText.includes(key));
            const matchesBoxes = checkedBoxes.every(box => {
                const cardData = (show.dataset[box.name] || "").toLowerCase();
                return cardData.includes(box.value.toLowerCase());
            });

            show.style.display = (matchesTags && matchesBoxes) ? "" : "none";
        });

        document.querySelectorAll(".badge:not(.more-songs-btn)").forEach(badge => {
            const badgeKey = normalizeTag(badge.getAttribute("data-tag") || "");
            badge.classList.toggle("active-badge", activeKeys.includes(badgeKey));
        });
    }

    // plain typing
    test.inputDiv.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !test.tag) {
            const plainWord = test.inputDiv.innerText.trim();
            if (plainWord !== "") {
                e.preventDefault();
                e.stopImmediatePropagation();
                test.addTag(plainWord, "", []);
                test.inputDiv.innerText = "";
                filterShows();
            }
        }
    }, true);

    // clean badge displays
    document.querySelectorAll(".badge:not(.more-songs-btn)").forEach(badge => {
        badge.style.cursor = "pointer";
        badge.addEventListener("click", () => {
            const badgeKey = normalizeTag(badge.getAttribute("data-tag") || badge.textContent);
            const displayLabel = getDisplayTitle(
                badge.textContent.replace(/^[📍📅🗓♫✮]\s*/u, "").trim()
            );

            const existingIndex = test.tags.findIndex(
                t => normalizeTag(t[0]) === badgeKey
            );

            if (existingIndex === -1) {
                test.addTag(displayLabel, "", []);
            } else {
                const delBtn = input.querySelector(`#tag_${existingIndex} .tagDelButton`);
                if (delBtn) delBtn.click();
            }
            filterShows();
        });
    });

// allows tag deletion
    const observer = new MutationObserver(filterShows);
    observer.observe(input, { childList: true, subtree: true });

    // come back here
    if (sortSelect) {
        sortSelect.addEventListener("change", sortShows);
    }

    if (filterForm) {
        filterForm.addEventListener("submit", (e) => {
            e.preventDefault();
            sortShows();
            filterShows();
        });
        filterForm.addEventListener("reset", () => {
            setTimeout(() => {
                sortShows();
                filterShows();
            }, 0);
        });
    }    // modals & pop-ups
    const modal = document.getElementById("show-modal");
    const closeModalBtn = document.getElementById("close-modal");
    const bitModal = document.getElementById("bit-modal");
    const closeBitModalBtn = document.getElementById("close-bit-modal");
    

    if (bitModal) {
        if (closeBitModalBtn) {
            closeBitModalBtn.addEventListener("click", () => bitModal.close());
        }
        bitModal.addEventListener("click", (e) => {
            if (e.target === bitModal) bitModal.close();
        });
    }

    if (modal) {
        shows.forEach(show => {
            const titleEl = show.querySelector("h4");
            if (!titleEl) return;

            titleEl.style.cursor = "pointer";
            titleEl.title = "Click for show details";

            titleEl.addEventListener("click", () => {
                const splitList = str => (str || "").split(",").map(s => s.trim()).filter(Boolean);

                document.getElementById("modal-title").textContent = titleEl.textContent;

                const loc = show.dataset.location || "Unknown Location";
                const date = show.dataset.date || show.dataset.year || "";
                const modalBadges = document.getElementById("modal-badges");
                modalBadges.innerHTML = "";

                // 1. Clone existing card groups (Characters, Humans, Location, Date ONLY)
                show.querySelectorAll(".tag-group").forEach(group => {
                    const clonedGroup = group.cloneNode(true);
                    clonedGroup.querySelectorAll(".summary-indicator, .song-tag, .bit-tag").forEach(el => el.remove());
                    if (clonedGroup.children.length > 0) {
                        modalBadges.appendChild(clonedGroup);
                    }
                });

                    // bits section if needed
                const bits = splitList(show.dataset.bits);
                if (bits.length) {
                    modalBadges.appendChild(document.createElement("hr"));

                    const bitHeading = document.createElement("h5");
                    bitHeading.textContent = "Comedic Bits:";
                    bitHeading.style.margin = "8px 0 4px 0";
                    modalBadges.appendChild(bitHeading);

                    const bitGroup = document.createElement("div");
                    bitGroup.className = "tag-group";

                                        bits.forEach(rawKey => {
                        const cleanKey = rawKey.toLowerCase().trim();
                        const info = BITS_MAP[cleanKey] || { label: rawKey.trim(), cls: "bit-tag" };
                        const bitBadge = makeBadge(`✮ ${info.label}`, info.cls || "bit-tag", cleanKey);

                        if (info.desc) {
                            bitBadge.classList.add("has-desc");
                            bitBadge.title = "Click to read bit description";
                        } else {
                            bitBadge.title = "No description recorded yet";
                        }

                        bitBadge.style.cursor = "pointer";
                        bitBadge.addEventListener("click", () => {
                            if (!bitModal) return;
                            document.getElementById("bit-modal-title").textContent = bitBadge.textContent;
                            document.getElementById("bit-modal-desc").textContent =
                                info.desc || "No description recorded for this comedic bit yet.";
                            bitModal.showModal();
                        });

                        bitGroup.appendChild(bitBadge);
                    });


                    modalBadges.appendChild(bitGroup);
                }

                // set list


                const songs = splitList(show.dataset.songs);
                if (songs.length) {
                    modalBadges.appendChild(document.createElement("hr"));

                    const songHeading = document.createElement("h5");
                    songHeading.textContent = "Set List:";
                    songHeading.style.margin = "8px 0 4px 0";
                    modalBadges.appendChild(songHeading);

                    const songGroup = document.createElement("div");
                    songGroup.className = "tag-group";

                    songs.forEach(song => {
                        const cleanKey = song.toLowerCase().trim();
                        const songsDict = window.SONGS_MAP || {};
                        const info = songsDict[cleanKey];
                        const songBadge = makeBadge(`🎵 ${song}`, "song-tag", cleanKey);

                        if (info) {
                            songBadge.classList.add("has-desc");
                            songBadge.title = "Click to read song details";
                        } else {
                            songBadge.title = "No song notes recorded yet";
                        }

                        songBadge.style.cursor = "pointer";
                        songBadge.addEventListener("click", () => {
                            if (!bitModal) return;
                            document.getElementById("bit-modal-title").textContent = songBadge.textContent;

                            const descContainer = document.getElementById("bit-modal-desc");
                            if (info) {
                                const songType = info.isCover ? "Cover" : "Original";
                                descContainer.innerHTML = `
                                    <p><strong>Type:</strong> ${songType}</p>
                                    <p><strong>Lead Vocalist:</strong> ${info.leadVocalist || "Unknown"}</p>
                                    <p><strong>Album:</strong> ${info.album || "Unreleased / Live Only"}</p>
                                    <p>${info.desc || ""}</p>
                                `;
                            } else {
                                descContainer.textContent = "No song notes recorded for this track yet.";
                            }

                            bitModal.showModal();
                        });

                        songGroup.appendChild(songBadge);
                    });

                    modalBadges.appendChild(songGroup);
                }



                    // hidden stuff
                const detailsEl = show.querySelector(".show-details");
                const modalBody = document.getElementById("modal-body");
                modalBody.innerHTML = detailsEl
                    ? detailsEl.innerHTML
                    : "<p>No notes recorded for this show yet.</p>";

                modal.showModal();
            });
        });

        if (closeModalBtn) {
            closeModalBtn.addEventListener("click", () => modal.close());
        }

        modal.addEventListener("click", (e) => {
            if (e.target === modal) modal.close();
        });
    }



});
