import { expect, request, test } from '@playwright/test'
import { BookingClient } from 'api/client/bookingClient'
import { Booking, BookingDates } from 'api/dto/booking';



test('Get Bookng details', async ({ request }) => {
    const client = new BookingClient(request);
    const booking = await client.getBooking('1');
    await console.log(booking.firstname);
});


test('Create Booking', async ({ request }) => {
    const bookingDates: BookingDates = {
        checkin: "date1",
        checkout: "date2"
    }

    const bookingKK:Booking = {
        firstname: "asjgf",
        lastname: "string",
        totalprice: 100,
        depositpaid: true,
        bookingdates: bookingDates,
        additionalneeds: "string"
    }
    const client = new BookingClient(request);
    const booking = await client.createBooking(bookingKK);
    await console.log(booking);

})