import { BookingDates } from "./bookingDates.dto"


export interface Booking{
    firstname: string,
    lastname: string,
    totalprice: number,
    depositpaid: boolean,
    bookingdates: BookingDates,
    additionalneeds: string
}