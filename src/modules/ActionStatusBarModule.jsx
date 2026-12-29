import React, { useState, useEffect, useMemo} from 'react';
import {useVidus} from '../context/VidusContext';
import './ActionStatusBarModule.scss';

function ActionStatusBar() {
    const {webrtc, initialized} = useVidus();
    const [items, setItems] = useState(null);

    // Listen to status changes
    let unsubscribe = null

    const displayItems = useMemo(() => {
        if (!Array.isArray(items)) return [];
        return items.filter(item => item?.visible !== false);
    }, [items]);

    useEffect(() => {
        setItems(webrtc.helpers.ui.actionStatusBar.getStatusItems())

        unsubscribe = webrtc.helpers.ui.actionStatusBar.onStatusChange(({items: updatedItems}) => {
            setItems(updatedItems)
        })

        return () => {
            if (unsubscribe) {
                unsubscribe()
            }
        }
    }, [webrtc])

    if (displayItems.length === 0) return null;

    return (
        <div className="action-status-bar">
            <div className="status-items">
                {displayItems.map((item) => {
                    if (item.type === 'separator') {
                        return (
                            <span key={item.id} className="separator">|</span>
                        )
                    }

                    if (item.type === 'badge') {
                        return (
                            <div
                                key={item.id}
                                className={`status-badge badge-${item.color || 'gray'}`}
                                title={item.tooltip || item.label}
                                onClick={item.action}
                                style={{cursor: item.action ? 'pointer' : 'default'}}
                            >
                                <span class="badge-label">{item.label}</span>
                                {item.badgeCount && (
                                    <span className="badge-count">{item.badgeCount}</span>
                                )}
                            </div>
                        )
                    }

                    if (item.type === 'button') {
                        return (
                            <button
                                className={`status-btn btn-${item.color || 'blue'}`}
                                title={item.tooltip || item.label}
                                onClick={item.action}
                            >
                                {item.label}
                            </button>
                        )
                    }
                })}
            </div>
        </div>
    )
}

export default ActionStatusBar;