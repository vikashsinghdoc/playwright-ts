import { BaseApi } from "api/core/baseApi";
import { Booking } from "api/dto/booking";


export class BookingClient extends BaseApi{


    async getBooking(id: string): Promise<Booking> {
        return this.get<Booking>(`https://restful-booker.herokuapp.com/booking/${id}`, { Accept: "application/json"});
    }

    async createBooking(payload: Booking): Promise<Booking>{
        return this.post<Booking>("https://restful-booker.herokuapp.com/booking/", payload, { Accept: "application/json"})
    }
}