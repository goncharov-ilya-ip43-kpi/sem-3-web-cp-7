import * as helper from './helper';
import Submitter, {events} from './requests';

export default class Animation {
    readonly #speed: number = 5;
    readonly #angle: number;
    readonly #rad: number;
    #vx: number;
    #vy: number;

    #frameId: number | null = null;
    
    #limiter: HTMLDivElement;
    #square: HTMLDivElement;

    #is_out: boolean = false;

    constructor() {
        const limiter = helper.checkHTMLElement("anim");
        const square = helper.checkHTMLElement("square");

        this.#limiter = limiter as HTMLDivElement;
        this.#square = square as HTMLDivElement;

        this.#angle = helper.randomNumber(0, 90);
        this.#rad = this.#angle * Math.PI / 180;
        this.#vx = Math.cos(this.#rad) * this.#speed;
        this.#vy = Math.sin(this.#rad) * this.#speed;
        if (Math.random() > 0.5) {
            this.#vx = -this.#vx;
        }
    }

    private set x(value: number) {
        this.#square.style.left = `${value}px`;
    }

    private set y(value: number) {
        this.#square.style.top = `${value}px`;
    }

    get x(): number {
        const value = getComputedStyle(this.#square).left;

        if (value.length > 2 && value.slice(-2) === "px") {
            return Number(value.slice(0, -2));
        } else {
            throw new Error("Not valid value of x");
        }
    }

    get y(): number {
        const value = getComputedStyle(this.#square).top;
        if (value.length > 2 && value.slice(-2) === "px") {
            return Number(value.slice(0, -2));
        } else {
            throw new Error("Not valid value of y");
        }
    }

    get is_out(): boolean {
        return this.#is_out;
    }

    public setRandomX(): void {
        const limiterWidth = this.#limiter.clientWidth;
        this.x = Math.floor(helper.randomNumber(0, limiterWidth)); 
        this.y = 0;
    }

    public start() {
        this.x += this.#vx;
        this.y += this.#vy;

        const xMax = this.#limiter.clientWidth;
        const yMax = this.#limiter.clientHeight;
        const squareWidth = this.#square.offsetWidth;
        const squareHeight = this.#square.offsetHeight;

        if (!this.#is_out) {
            if (this.x <= 0 || this.x + squareWidth >= xMax) {
                this.#vx = -this.#vx;
                Submitter.submit({event_name: events.touchBorders});
            } else if (this.y <= 0) {
                this.#vy = -this.#vy;
                Submitter.submit({event_name: events.touchBorders});
            } else if (this.y + squareHeight >= yMax) {
                this.#is_out = true; 
                Submitter.submit({event_name: events.leavedField});
            }
        }

        this.#frameId = requestAnimationFrame(this.start.bind(this));
    }

    public stop() {
        if (this.#frameId) {
            cancelAnimationFrame(this.#frameId);
        } else {
            console.warn("Frame id is not defined");
        }
    }
}