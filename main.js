// ==UserScript==
// @name         Eco Adder - HN
// @author       Michael Moreno
// @description  Save HN Articles for later reading
// @homepageURL  https://greasyfork.org/
// @match        https://news.ycombinator.com/
// @match        https://news.ycombinator.com/news*
// @version      1.0.0
// @require      https://cdn.jsdelivr.net/npm/toastify-js@1.12.0
// @license      MITNC-1.1
// ==/UserScript==

"use strict";

const UserScriptName = "Eco HN Adder";
const UserScriptVersion = "1.0.0";

const ListName = null;
const SecurityKey = null;

async function main() {
    addCssForToastify(document);

    if (ListName == null) {
        showErrorMessage("Must specify ListName for Eco Adder.");
        return;
    }

    if (SecurityKey == null) {
        showErrorMessage("Must specify SecurityKey for Eco Adder.");
        return;
    }

    const items = document.querySelectorAll(".subline");

    for (let i = 0; i < items.length; i++) {
        const item = items[i];

        const btnAddToEco = item.querySelector('[data-name="addToEco"]');

        if (btnAddToEco) {
            // If one as an Eco Adder button, they probably all do.
            break;
        }

        const link = document.createElement("a");
        link.href = "#";
        link.textContent = "Add to Eco";
        link.dataset.name = "addToEco";

        item.insertBefore(link, item.lastElementChild);
        item.lastElementChild.before(" | ", item.lastElementChild);
    }

    document.addEventListener("click", async (event) => {

        const link = event.target.closest("a");

        if (!link) {
            return;
        }

        if (link.dataset.name !== "addToEco") {
            return;
        }

        event.preventDefault();

        const postInfo = link.parentElement.parentElement.parentElement.previousElementSibling;
        const commentLink = link.previousElementSibling;

        if (!postInfo) {
            console.error("Problem getting article element");

            return;
        }

        const firstMatch = postInfo.querySelector(".titleline");
        const firstLink = firstMatch.querySelector("a");

        if (!firstLink) {
            console.error("Problem getting link element");

            return;
        }

        if (!commentLink) {
            console.error("Problem getting comment link");

            return;
        }

        const payload = {
            subject: firstLink.textContent.trim(),
            link: commentLink.href.trim(),
            listName: ListName,
        };

        try {
            const response = await fetch("https://mikesbytes.net/eco/create-external-task", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "SecurityKey": SecurityKey,
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                showInfoMessage("Item added");
            } else {
                showErrorMessage(`Couldn't add item: Status ${response.status}`);

            }

        } catch (error) {
            showErrorMessage(`Couldn't add item: ${error}`);
        }
    });
}

function addCssForToastify(document) {
    const cssLink = document.createElement("link");
    cssLink.rel = "stylesheet";
    cssLink.type = "text/css";
    cssLink.href =
        "https://cdn.jsdelivr.net/npm/toastify-js/src/toastify.min.css";

    document.head.appendChild(cssLink);
}

function showInfoMessage(message) {
    Toastify({
        text: message,
        duration: 3000,
        destination: "https://github.com/apvarun/toastify-js",
        newWindow: true,
        close: true,
        gravity: "top",
        position: "center",
        stopOnFocus: true,
        style: {
            background: "linear-gradient(to right, #00b09b, #96c93d)",
        },
    }).showToast();
}

function showErrorMessage(message) {
    Toastify({
        text: message,
        duration: 3000,
        destination: "https://github.com/apvarun/toastify-js",
        newWindow: true,
        close: true,
        gravity: "top",
        position: "center",
        stopOnFocus: true,
        style: {
            background: "linear-gradient(to right, #ff5f6d, #ffc371)",
        },
    }).showToast();
}

main();