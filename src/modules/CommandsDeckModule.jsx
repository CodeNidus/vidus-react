import React, {useState, useMemo, useEffect, useRef, useCallback} from 'react';
import { useVidus } from '../context/VidusContext';
import DeckBtn from '../helpers/DeckBtn';
import './CommandsDeckModule.scss';

const CommandsDeckModule = ({ userSettings, setUserSettings, onOpenModule, onRoomLeft }) => {
  const { webrtc } = useVidus();
  const [switcher, setSwitcher] = useState({});

  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const moreOptionsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (moreOptionsRef.current && !moreOptionsRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const { moreMenuItems, filteredActions } = useMemo(() => {
    const menuItems = [];
    const actions = {};

    if (webrtc?.actions) {
      for (const [key, value] of Object.entries(webrtc.actions)) {
        if (value?.category?.includes(['deck'])) {
          actions[key] = value;
          menuItems.push({
            id: key,
            label: value.name,
            icon: value.icon,
            name: value.name,
          });
        }
      }
    }

    return { moreMenuItems: menuItems, filteredActions: actions };
  }, [webrtc]);


  const toggleMoreMenu = useCallback(() => {
    setShowMoreMenu((prev) => !prev);
  }, []);

  const handleMenuItemClick = useCallback((item) => {
    setShowMoreMenu(false);

    const action = webrtc.getAction(item.name);
    action.run();
  }, [webrtc]);

  const menuStyle = {
      bottom: '100%',
      right: '0',
      marginBottom: '10px',
    };

  const muteDevice = (device) => {
    if (device === 'camera') {
      webrtc.Media.muteCamera();
    } else {
      webrtc.Media.muteMicrophone();
    }
  };

  const terminate = () => {
    const action = webrtc.getAction('terminate');

    action.setAsModeratorAction();
    action.run();
  };

  const openModule = (module) => {
    setSwitcher(prev => ({ ...prev, [module]: !prev[module] }));
    
    if (onOpenModule) {
      onOpenModule(module);
    }
  };

  return (
    <div className="command-deck">
      <div className="deck-btn">
        <DeckBtn
          label="Left the room"
          icons={[{ icon: 'phone', status: true }]}
          variant="danger"
          onClick={onRoomLeft}
        />

        <DeckBtn
          label="Terminate"
          icons={[{ icon: 'power', status: true }]}
          variant="danger"
          isCreator
          onClick={terminate}
        />

        <DeckBtn
          label={!userSettings.camDisable ? 'Turn on camera' : 'Turn off camera'}
          icons={[
            { icon: 'video', status: !userSettings.camDisable },
            { icon: 'video-off', status: userSettings.camDisable },
          ]}
          setSwitch={userSettings.camDisable}
          onClick={() => muteDevice('camera')}
        />

        <DeckBtn
          label={!userSettings.micDisable ? 'Turn on microphone' : 'Turn off microphone'}
          icons={[
            { icon: 'microphone', status: !userSettings.micDisable },
            { icon: 'microphone-off', status: userSettings.micDisable },
          ]}
          setSwitch={userSettings.micDisable}
          onClick={() => muteDevice('microphone')}
        />

        <DeckBtn
          label="Chat"
          className={userSettings.newMessage ? 'notify' : ''}
          icons={[{ icon: 'chat-processing', status: true }]}
          onClick={() => openModule('chat')}
        />

        <DeckBtn
          label="People"
          className={userSettings.newAdmitRequest ? 'notify' : ''}
          icons={[{ icon: 'account-multiple', status: true }]}
          onClick={() => openModule('people')}
        />

        {webrtc.configs.development?.canvas?.enable && (
          <DeckBtn
            label="Canvas"
            icons={[{ icon: 'file-document', status: true }]}
            setSwitch={switcher?.canvas}
            isCreator
            onClick={() => openModule('canvas')}
          />
        )}

        <DeckBtn
          label={!userSettings.share ? 'Enable screen share' : 'Disable screen share'}
          icons={[{ icon: 'monitor-share', status: true }]}
          setSwitch={userSettings.share}
          disableOnPhone
          onClick={() => openModule('screen')}
        />

        <DeckBtn
          label={!userSettings.record ? 'Start record' : 'Stop record'}
          icons={[
            { icon: 'record-circle', status: !userSettings.record },
            { icon: 'stop', status: userSettings.record },
          ]}
          variant="danger"
          isCreator
          disableOnFirefox
          onClick={() => openModule('record')}
        />

        <div className="more-options-wrapper" ref={moreOptionsRef}>
          <DeckBtn
            label="More"
            icons={[{ icon: 'dots-horizontal', status: true }]}
            variant="default"
            onClick={(e) => {
              e.preventDefault();
              toggleMoreMenu();
            }}
          />

          {showMoreMenu && (
              <div className="more-menu" style={menuStyle}>
                <div className="menu-items">
                    {moreMenuItems.map(item => (
                        <button
                          key={item.id}
                          className="menu-item"
                          onClick={() => handleMenuItemClick(item)}
                          >
                            <span className="menu-item-icon">
                                <i className={`mdi mdi-${item.icon}`}></i>
                            </span>
                          <span className="menu-item-label">{item.label}</span>
                        </button>
                    ))}
                </div>
              </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default CommandsDeckModule;

