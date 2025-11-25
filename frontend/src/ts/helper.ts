export const checkHTMLElement = function (id: string): HTMLElement {
    const element = document.getElementById(id);
    if (element === null) {
        throw new Error(`Element with id ${id} is not defined`);
    }
    return element;
}

export const randomNumber = function (start: number, end: number): number {
    if (start >= end) {
        throw new Error("Start can not be bigger or equal to end number");
    }
    
    const rnd: number = Math.random();
    return start + (end - start) * rnd;
}

export const setLocalStorage = function (name: string, obj: any): string {
    const storage = localStorage.getItem(name);
    if (!storage) {
        const stringified = JSON.stringify(obj)
        localStorage.setItem(name, stringified);
        return stringified;
    }

    return storage;
}

export const toLocalISO = function (date: Date = new Date()) {
    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60000);
    return local.toISOString().slice(0, 23);
}