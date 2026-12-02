// The emails of the Direct channel, as plain text. Pure: the server fills them and sends them (lib/server/mail.ts).
import { formatDate, type IsoDate } from './dates';
import { HOLD_HOURS } from './rules';

export type Mail = { subject: string; text: string };

export type StaySummary = {
  ref: string;
  placeName: string;
  placeWhere: string;
  checkIn: IsoDate;
  checkOut: IsoDate;
  nights: number;
  guests: number;
  guestName: string;
  estimatedTotal: string;
};

const sign = '\n\nAmihan Group of Properties';
const lines = (s: StaySummary) =>
  [
    `${s.placeName}, ${s.placeWhere}`,
    `Check-in: ${formatDate(s.checkIn)}, from 14:00`,
    `Check-out: ${formatDate(s.checkOut)}, by 11:00`,
    `${s.nights} ${s.nights === 1 ? 'night' : 'nights'}, ${s.guests} ${s.guests === 1 ? 'guest' : 'guests'}`,
    `Estimated total: ${s.estimatedTotal}`,
    `Reference: ${s.ref}`,
  ].join('\n');

export const requestReceived = (s: StaySummary): Mail => ({
  subject: `We have your request for ${s.placeName}`,
  text: `Hello ${s.guestName},\n\nWe have your booking request. We hold these nights for you for ${HOLD_HOURS} hours while we check it, and we reply by email before then.\n\n${lines(s)}\n\nThis is a request, not yet a confirmed stay. Please do not pay anything until we accept it.${sign}`,
});

export const requestAccepted = (s: StaySummary, paymentMessage: string): Mail => ({
  subject: `Accepted: ${s.placeName}, ${formatDate(s.checkIn)}`,
  text: `Hello ${s.guestName},\n\n${paymentMessage.trim()}\n\n${lines(s)}${sign}`,
});

export const requestDeclined = (s: StaySummary, reason: string, idDeleted: boolean): Mail => ({
  subject: `Your request for ${s.placeName}`,
  text: `Hello ${s.guestName},\n\nWe are sorry, we cannot accept your request for these dates.${reason.trim() ? `\n\n${reason.trim()}` : ''}\n\n${lines(s)}\n\n${idDeleted ? 'We have deleted the ID you sent us.' : 'We will delete the ID you sent us within a day.'} You are welcome to ask for other dates.${sign}`,
});

export const requestExpired = (s: StaySummary): Mail => ({
  subject: `Your request for ${s.placeName} has expired`,
  text: `Hello ${s.guestName},\n\nWe could not answer your request within ${HOLD_HOURS} hours, so these nights are no longer held for you. We are sorry. If you still want to stay, please send a new request.\n\n${lines(s)}\n\nWe will delete the ID you sent us within a day.${sign}`,
});

export const stayCancelled = (s: StaySummary, reason: string): Mail => ({
  subject: `Cancelled: ${s.placeName}, ${formatDate(s.checkIn)}`,
  text: `Hello ${s.guestName},\n\nYour stay has been cancelled.${reason.trim() ? `\n\n${reason.trim()}` : ''}\n\n${lines(s)}\n\nIf you think this is a mistake, reply to this email.${sign}`,
});

export const staffNewRequest = (s: StaySummary, dashboardUrl: string): Mail => ({
  subject: `New request: ${s.placeName}, ${formatDate(s.checkIn)}`,
  text: `${s.guestName} asks to stay.\n\n${lines(s)}\n\nAccept or decline within ${HOLD_HOURS} hours, or the request expires:\n${dashboardUrl}`,
});

export const staffExpiringSoon = (s: StaySummary, dashboardUrl: string): Mail => ({
  subject: `Expires soon: ${s.guestName}, ${s.placeName}`,
  text: `This request expires in less than 4 hours.\n\n${lines(s)}\n\n${dashboardUrl}`,
});
