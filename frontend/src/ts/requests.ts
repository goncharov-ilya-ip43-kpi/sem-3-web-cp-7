import {setLocalStorage, toLocalISO} from './helper';

const baseURL: URL = new URL("http://localhost:8000/");

export const events = { 
    buttonPlay: 'button play was pressed',
    buttonClose: 'button close was pressed',
    buttonStart: 'button start was pressed',
    buttonStop: 'button stop was pressed',
    buttonReload: 'button reload was pressed',
    touchBorders: 'square touched top or bottom border',
    leavedField: 'square leaved animation field'
} as const;

type StatusType = "success" | "error";
type SubmissionType = "direct" | "localStorage";
type EventType = typeof events[keyof typeof events];

interface ServerAnswer {
    status: StatusType;
    error?: string;
}

export interface EventInterface {
    id: number;
    submission_name: SubmissionType;
    event_name: EventType;
    defined_at: string;
}

type PostEventInterface = Omit<EventInterface, "id" | "defined_at"> & Partial<Pick<EventInterface, "defined_at">>;

interface PostEventReply {
    id: number
}

type SubmitPostEventInterface = Omit<EventInterface, "id" | "submission_name" | "defined_at">;

interface MethodsIds {
    directMethod: number,
    localStorageMethod: number
}

export interface MethodResponses {
    directMethod: EventInterface, 
    localStorageMethod: EventInterface
}

type UnreadType = MethodsIds[];

const RequestsEnum = {
    postEvent: "index.php?action=post_event",
    getEvent: "index.php?action=get_event"
} as const;

class Request {
    static async postEvent(data: PostEventInterface): Promise<ServerAnswer & PostEventReply> {
        const url = new URL(RequestsEnum.postEvent, baseURL);
        return fetch(url.href, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        }).then(res => res.json());
    }

    static async getEvent(id: number): Promise<ServerAnswer & EventInterface> {
        const url = new URL(RequestsEnum.getEvent, baseURL);
        url.searchParams.set("id", String(id));
        return fetch(url.href, {
            method: 'GET',
            headers: {'Content-Type': 'application/json'}
        }).then(res => res.json());
    }
}

export default class Submitter {
    static readonly localStorageEventName = "event";
    static readonly localStorageUnreadName = "unread";

    private static async directSubmit(data: SubmitPostEventInterface): Promise<number | null> {
        const directPostedData: PostEventInterface = {
            ...data,
            submission_name: "direct"
        };

        return Request.postEvent(directPostedData).then(response => {
            switch (response.status) {
                case "success":
                    console.info("Post request via direct sending of event is succeed");
                    break;
                case "error":
                    console.error("Error while posting event via direct way");
                    break;
                default:
                    break;
            }

            return response.id ?? null;
        });
    }

    private static async localStorageSubmit(data: SubmitPostEventInterface): Promise<number | null | undefined> {
        const localStoragePostedData: PostEventInterface = {...data, ...{
            submission_name: "localStorage",
            defined_at: toLocalISO()
        }};

        localStorage.setItem(Submitter.localStorageEventName, JSON.stringify(localStoragePostedData));
        const event = localStorage.getItem(Submitter.localStorageEventName);
        if (!event) {
            console.warn("Event is not defined in localStorage");
            return;
        }

        const parsedEvent = JSON.parse(event);
        
        return Request.postEvent(parsedEvent).then(response => {
            switch (response.status) {
                case "success":
                    console.info("Post request via localStorage of event is succeed");
                    break;
                case "error":
                    console.error("Error while posting event via localStorage way");
                    break;
                default:
                    break;
            }

            return response.id ?? null;
        });

        localStorage.removeItem(Submitter.localStorageEventName);
    }

    static async submit(data: SubmitPostEventInterface): Promise<void> {        
        const [dId, lsId] = await Promise.all([
            Submitter.directSubmit(data),
            Submitter.localStorageSubmit(data)
        ]);

        if (!dId || !lsId) {
            console.error("Error writing unread in localStorage");
            return;
        }

        const unread: UnreadType = JSON.parse(setLocalStorage(Submitter.localStorageUnreadName, []));
        unread.push({
            directMethod: dId,
            localStorageMethod: lsId
        });
        localStorage.setItem(Submitter.localStorageUnreadName, JSON.stringify(unread));
    }
    
    static async getUnread(): Promise<MethodResponses[]> {
        const unread: UnreadType = JSON.parse(setLocalStorage(Submitter.localStorageUnreadName, []));
        
        const entities: MethodResponses[] = [];

        for (const ids of unread) {
            const directResponse = await Request.getEvent(ids.directMethod);
            const localStorageResponse = await Request.getEvent(ids.localStorageMethod);

            const entity: MethodResponses = {
                directMethod: directResponse,
                localStorageMethod: localStorageResponse
            }

            entities.push(entity);
        }

        localStorage.removeItem(Submitter.localStorageUnreadName);

        return entities;
    }
}