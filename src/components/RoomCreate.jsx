import React, { useState, useMemo } from 'react';
import { useVidus } from '../context/VidusContext';
import RoomShare from './RoomShare';
import './RoomCreate.css';

const pad = (n) => String(n).padStart(2, '0');

const toLocalInput = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

const toUtcIso = (localValue) => {
  const datetime = new Date(localValue);
  return isNaN(datetime) ? null : datetime.toISOString();
};

const RoomCreate = ({ token, onRoomCreated }) => {
  const { webrtc } = useVidus();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: null, type: 'success' });
  const [createdRoomId, setCreatedRoomId] = useState(null);
  const [room, setRoom] = useState({
    name: '',
    moderator: '',
    start_time: '',
    end_time: '',
    expire_time: '',
    authorisable: false,
  });

  // Stable base time: 2 days from now, computed once
  const roomMinTime = useMemo(() => {
    const base = new Date();
    base.setDate(base.getDate() + 2);
    return toLocalInput(base);
  }, []);

  // Populate defaults once, using local time
  React.useEffect(() => {
    const base = new Date();
    base.setDate(base.getDate() + 2);

    const at = (mins) => {
      const d = new Date(base.getTime() + mins * 60_000);
      return toLocalInput(d);
    };

    setRoom(prev => ({
      ...prev,
      start_time: at(1),
      end_time: at(10),
      expire_time: at(10),
    }));
  }, []);

  const handleChange = (field, value) => {
    setRoom(prev => ({
      ...prev,
      [field]: value,
      // The expire time follows the end time. It can still be changed afterwards.
      ...(field === 'end_time' && { expire_time: value }),
    }));
  };

  const createRoom = async (e) => {
    e.preventDefault();
    setMessage({ text: null, type: 'success' });
    setCreatedRoomId(null);

    if (!room.name || !room.start_time || !room.end_time || !room.expire_time) {
      setMessage({ type: 'error', text: 'Please fill all required fields.' });
      return false;
    }

    setLoading(true);

    try {
      const payload = {
        ...room,
        // The API requires a moderator name, so an empty field sends the default.
        moderator: room.moderator.trim() || 'moderator',
        start_time: toUtcIso(room.start_time),
        end_time: toUtcIso(room.end_time),
        expire_time: toUtcIso(room.expire_time),
      };

      const response = await webrtc.createRoom(payload);

      setCreatedRoomId(response.room.id);
      setRoom(prev => ({ ...prev, name: '' }));

      if (onRoomCreated) {
        onRoomCreated(response.room);
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.status === 403
            ? "You don't have permission to create rooms."
            : 'Error happened! ' + error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="room-register" className="card">
      <h2>Create Room</h2>
      <form onSubmit={createRoom}>
        <div className="room-form-grid">
          <div className="text-field">
            <label htmlFor="room-name">
              Room Name <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="room-name"
              type="text"
              required
              value={room.name}
              onChange={(e) => handleChange('name', e.target.value)}
            />
          </div>
          <div className="text-field">
            <label htmlFor="room-moderator">Moderator</label>
            <input
              id="room-moderator"
              type="text"
              placeholder="Who hosts the meeting? (optional)"
              value={room.moderator}
              onChange={(e) => handleChange('moderator', e.target.value)}
            />
          </div>
          <div className="text-field">
            <label htmlFor="room-start">Start Time</label>
            <input
              id="room-start"
              type="datetime-local"
              value={room.start_time}
              min={roomMinTime}
              onChange={(e) => handleChange('start_time', e.target.value)}
            />
          </div>
          <div className="text-field">
            <label htmlFor="room-end">End Time</label>
            <input
              id="room-end"
              type="datetime-local"
              value={room.end_time}
              min={room.start_time}
              onChange={(e) => handleChange('end_time', e.target.value)}
            />
          </div>
          <div className="text-field">
            <label htmlFor="room-expire">Expire Time</label>
            <input
              id="room-expire"
              type="datetime-local"
              value={room.expire_time}
              min={room.end_time}
              onChange={(e) => handleChange('expire_time', e.target.value)}
            />
          </div>
          <div className="room-form-switch">
            <span className="text-bold">Authorisable</span>
            <label className="switch">
              <input
                type="checkbox"
                aria-label="Authorisable"
                checked={room.authorisable}
                onChange={(e) => handleChange('authorisable', e.target.checked)}
              />
              <span className="slider"></span>
            </label>
          </div>
        </div>
        <div className="room-form-actions">
          {!loading ? (
            <input type="submit" className="btn" value="Create Room" />
          ) : (
            <span>Please wait ...</span>
          )}
        </div>
      </form>

      {createdRoomId && <RoomShare key={createdRoomId} roomId={createdRoomId} />}

      {message.text && (
        <div className={message.type}>
          {message.text}
        </div>
      )}
    </div>
  );
};

export default RoomCreate;