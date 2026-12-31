// The current page address with the room added. Other query values are kept,
// because some sites need them to find the page (e.g. WordPress "?page_id=12").
const roomLink = (roomId, href = window.location.href) => {
  const url = new URL(href);
  url.searchParams.set('room_id', roomId);
  url.hash = '';
  return url.toString();
};

export default roomLink;
