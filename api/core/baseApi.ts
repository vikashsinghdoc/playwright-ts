import { APIRequestContext, expect } from "@playwright/test";

export class BaseApi{


    constructor(protected request:APIRequestContext) {}

    async get<T>(url:string, headers: Record<string, string> = {}): Promise<T>{
        const response = await this.request.get(url, { headers });
        await expect(response.status(), `GET call to ${url}: FAILED`).toBeLessThan(300);
        return response.json();
    }

    async post<T>(url: string, body: any = {}, headers: Record<string,string> = {}): Promise<T>{

        const response=await this.request.post(url, {
            data:body, 
            headers: { "Content-Type": "application/json", ...headers}
        });
        expect(response.status(), `POST cal to: ${url}: FAILED`).toBeLessThan(300);
        return response.json();
    }

    async patch<T>(url: string, body: any = {}, headers: Record<string, string> = {}): Promise<T>{
        const response=await this.request.patch(url, {
            data: body,
            headers: {"Content-Type": "aplication/json", ...headers}
        });
        expect(response.status(), `POST cal to: ${url}: FAILED`).toBeLessThan(300);
        return response.json();
    }

    async delete<T>(url:string, headers: Record<string, string> = {}): Promise<T>{
        const response = await this.request.delete(url, { headers });
        expect(response.status(), `DELETE call to: ${url}: FAILED`).toBeLessThan(300);
        return response.json();
    }


}