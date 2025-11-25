import * as helper from './helper';
import Animation from './animation';
import Submitter, {events} from './requests';
import type {MethodResponses, EventInterface} from './requests';

class LayoutsManager {
    #playButton: HTMLButtonElement;
    #directInfoLayout: HTMLDivElement;
    #lsInfoLayout: HTMLDivElement;
    #workLayout: HTMLDivElement;
    #closeButton: HTMLButtonElement;
    #startButton: HTMLButtonElement;
    #reloadButton: HTMLButtonElement;
    #stopButton: HTMLButtonElement;
    #controlsInfo: HTMLDivElement;
    
    #animation: Animation;

    #addEventInfo(event: MethodResponses): void {
        const foo = function(element: HTMLElement, data: EventInterface): void {
            element.insertAdjacentHTML("beforeend", 
                `<div class="info-element">
                    ${data.event_name} at ${data.defined_at}
                </div>`);
        }

        foo(this.#directInfoLayout, event.directMethod);
        foo(this.#lsInfoLayout, event.localStorageMethod);
    }

    #eventListener(element: HTMLElement, eventType: keyof HTMLElementEventMap, handler: (event: Event) => any): void {
        element.addEventListener(eventType, handler.bind(this));
    }

    constructor() {
        // Checking
        const playButton = helper.checkHTMLElement("play");
        const directInfoLayout = helper.checkHTMLElement("direct-info").querySelector(".info-elements");
        const lsInfoLayout = helper.checkHTMLElement("ls-info").querySelector(".info-elements");
        const workLayout = helper.checkHTMLElement("work");
        
        const closeButton = helper.checkHTMLElement("close");
        const startButton = helper.checkHTMLElement("start");
        const reloadButton = helper.checkHTMLElement("reload");
        const stopButton = helper.checkHTMLElement("stop");
        const controlsInfo = helper.checkHTMLElement("controls-info");

        // Defining
        this.#directInfoLayout = directInfoLayout as HTMLDivElement;
        this.#lsInfoLayout = lsInfoLayout as HTMLDivElement;
        this.#playButton = playButton as HTMLButtonElement;
        this.#workLayout = workLayout as HTMLDivElement;
        
        this.#closeButton = closeButton as HTMLButtonElement;
        this.#startButton = startButton as HTMLButtonElement;
        this.#reloadButton = reloadButton as HTMLButtonElement;
        this.#stopButton = stopButton as HTMLButtonElement;
        this.#controlsInfo = controlsInfo as HTMLDivElement;

        // Listeners
        this.#eventListener(this.#playButton, "click", this.#playButtonEventHandler);
        this.#eventListener(this.#closeButton, "click", this.#closeButtonEventHandler);
        this.#eventListener(this.#startButton, "click", this.#startButtonEventHandler);
        this.#eventListener(this.#reloadButton, "click", this.#reloadButtonEventHandler);
        this.#eventListener(this.#stopButton, "click", this.#stopButtonEventHandler);

        this.#animation = new Animation();
    }

    #playButtonEventHandler(event: Event): void {
        event.preventDefault();
        this.#workLayout.style.display = "flex";

        this.#animation.setRandomX();
        Submitter.submit({event_name: events.buttonPlay});
        this.#controlsInfo.innerText = events.buttonPlay;
    }

    async #closeButtonEventHandler(event: Event): Promise<void> {
        event.preventDefault();
        this.#workLayout.style.display = "none";

        this.#animation.stop();
        this.#animation = new Animation();
        this.#startButton.style.display = "initial";
        this.#reloadButton.style.display = "none";
        this.#stopButton.style.display = "none";

        await Submitter.submit({event_name: events.buttonClose});
        this.#controlsInfo.innerText = events.buttonClose;

        Submitter.getUnread().then(unread => {
            console.log("start");
            unread.forEach(value => {
                console.log("center");
                this.#addEventInfo(value);
            });
            console.log("end");
        });
    }

    #startButtonEventHandler(event: Event): void {
        event.preventDefault();
        this.#animation.start();

        this.#startButton.style.display = "none";
        this.#reloadButton.style.display = "none";
        this.#stopButton.style.display = "initial";

        Submitter.submit({event_name: events.buttonStart});
        this.#controlsInfo.innerText = events.buttonStart;
    }

    #reloadButtonEventHandler(event: Event): void {
        event.preventDefault();

        this.#startButton.style.display = "initial";
        this.#reloadButton.style.display = "none";
        this.#stopButton.style.display = "none";

        this.#animation = new Animation();
        this.#animation.setRandomX();

        Submitter.submit({event_name: events.buttonReload});
        this.#controlsInfo.innerText = events.buttonReload;
    }

    #stopButtonEventHandler(event: Event): void {
        event.preventDefault();
        this.#animation.stop();

        this.#stopButton.style.display = "none";
        if (this.#animation.is_out) {
            this.#reloadButton.style.display = "initial";
        } else {
            this.#startButton.style.display = "initial";
        }

        Submitter.submit({event_name: events.buttonStop});
        this.#controlsInfo.innerText = events.buttonStop;
    }
}

const main = function(): void {
    (new LayoutsManager());
}

main();