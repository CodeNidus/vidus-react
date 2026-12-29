import React from 'react';
import { VidusProvider, useVidus } from './context/VidusContext';
import VCRooms from './components/Rooms';
import VCRoomsList from './components/RoomsList';
import VCRoomCreate from './components/RoomCreate';
import VCRoomJoin from './components/RoomJoin';
import VCDialog from './helpers/Dialog';

export { VidusProvider, useVidus };
export { VCRooms, VCRoomsList, VCRoomCreate, VCRoomJoin, VCDialog };


export function VidusCreator(options = {}) {
  const { configs = {}, actions = {}, themes = {}, overrides = {} } = options;

  return {
    configs,
    actions,
    themes,
    overrides,
    Provider: ({ children }) => (
      <VidusProvider
        configs={configs}
        actions={actions}
        themes={themes}
        overrides={overrides}
      >
        {children}
      </VidusProvider>
    )
  };
}

const VidusReact = {
  VCRooms,
  VCRoomsList,
  VCRoomCreate,
  VCRoomJoin,
  VCDialog,
  VidusProvider,
  useVidus,
  VidusCreator
};

export default VidusReact;