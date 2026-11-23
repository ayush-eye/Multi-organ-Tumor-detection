import React from 'react';
import OrganCard from './OrganCard';
import { getOrganList } from '../config/organs';

const OrganSelector = ({ selectedOrgan, onSelect, modelStatuses = null }) => {
  const organs = getOrganList();

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {organs.map((organ) => {
          const backend = modelStatuses?.[organ.id];
          const isAvail = modelStatuses ? Boolean(backend?.available) : null;
          const mergedOrgan = backend?.classes?.length
            ? { ...organ, name: backend.display_name || organ.name, classes: backend.classes }
            : organ;
          return (
            <OrganCard 
              key={organ.id} 
              organ={mergedOrgan} 
              isSelected={selectedOrgan?.id === organ.id}
              onClick={() => onSelect && onSelect(organ)}
              modelAvailable={isAvail}
            />
          );
        })}
      </div>
    </div>
  );
};

export default OrganSelector;
