import React, { useState } from 'react';
import roomLink from '../helpers/roomLink';
import Icon from '../helpers/Icon';
import './RoomShare.css';

// Shown after a room is created, so the creator can't miss how to invite people.
const RoomShare = ({ roomId }) => {
  const [status, setStatus] = useState('');
  const link = roomLink(roomId);

  const share = async () => {
    setStatus('');
    try {
      // Not every browser has a share menu. Those copy the link instead.
      if (navigator.share) {
        await navigator.share({
          url: link,
          title: 'Join my video meeting',
          text: 'Join my video meeting.'
        });
        return;
      }
      await navigator.clipboard.writeText(link);
      setStatus('Link copied. Paste it into your invitation.');
    } catch (error) {
      // AbortError: the user closed the share menu.
      if (error.name !== 'AbortError') {
        setStatus('Could not share. Select the link above and copy it.');
      }
    }
  };

  return (
    <div className="room-share" role="status">
      <h3>Room created!</h3>
      <p>Send this link to your attendees:</p>
      <input
        type="text"
        readOnly
        aria-label="Room link"
        value={link}
        onFocus={(e) => e.target.select()}
      />
      <button type="button" className="btn" onClick={share}>
        <Icon icon="share-variant-outline" /> Share link
      </button>
      {status && <p className="room-share-status">{status}</p>}
    </div>
  );
};

export default RoomShare;
