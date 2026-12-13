
import React from 'react';
import { BsCalendar3, BsArrowRight, BsArrowCounterclockwise } from 'react-icons/bs';

export default function ProgressDateRangeSection({
    appliedEndDate,
    appliedStartDate,
    commonStyle,
    firstCountedDate,
    lastCountedDate,
    onApplyRange,
    onOpenDatePicker,
    onResetRange,
    pickerError,
    progressStyles,
    selectedEndDate,
    selectedStartDate,
}) {
    const startDate = selectedStartDate || appliedStartDate || firstCountedDate;
    const endDate = selectedEndDate || appliedEndDate || lastCountedDate;

    const dateFieldStyle = {
        flex: '1 1 180px',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '7px',
    };

    const dateButtonStyle = {
        width: '100%',
        minWidth: 0,
        padding: '12px 14px',
        borderRadius: '10px',
        border: '1px solid var(--app-border-color, rgba(255,255,255,0.10))',
        backgroundColor: 'var(--app-control-color, rgba(255,255,255,0.04))',
        color: 'var(--app-text-color, #fff)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        fontSize: '15px',
        fontWeight: 600,
        cursor: 'pointer',
        textAlign: 'left',
        boxSizing: 'border-box',
        transition: 'border-color 0.2s ease',
    };

    const mutedLabelStyle = {
        fontSize: '12px',
        fontWeight: 600,
        letterSpacing: '0.07em',
        opacity: 0.6,
    };

    return (
        <div style={{
            ...progressStyles.card,
            marginBottom: '18px',
            padding: '16px 18px',
            gap: '14px',
        }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap',
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                }}>
                    <BsCalendar3
                        size={17}
                        style={{ opacity: 0.75 }}
                    />

                    <h2 style={{
                        ...commonStyle.title,
                        margin: 0,
                        fontSize: '18px',
                        fontWeight: 700,
                    }}>
                        Statistics period
                    </h2>
                </div>

                <span style={{
                    fontSize: '12px',
                    opacity: 0.55,
                }}>
                    Select date range
                </span>
            </div>

            {/* Date fields and actions */}
            <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '12px',
                flexWrap: 'wrap',
            }}>
                {/* Start date */}
                <div style={dateFieldStyle}>
                    <span style={mutedLabelStyle}>
                        FROM DATE
                    </span>

                    <button
                        type="button"
                        style={dateButtonStyle}
                        onClick={() => onOpenDatePicker('start')}
                        aria-label="Select start date"
                    >
                        <span style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}>
                            {startDate || 'No data'}
                        </span>

                        <BsCalendar3
                            size={17}
                            style={{ flexShrink: 0, opacity: 0.75 }}
                        />
                    </button>
                </div>

                {/* Range separator */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '42px',
                    opacity: 0.4,
                }}>
                    <BsArrowRight size={17} />
                </div>

                {/* End date */}
                <div style={dateFieldStyle}>
                    <span style={mutedLabelStyle}>
                        TO DATE
                    </span>

                    <button
                        type="button"
                        style={dateButtonStyle}
                        onClick={() => onOpenDatePicker('end')}
                        aria-label="Select end date"
                    >
                        <span style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}>
                            {endDate || 'No data'}
                        </span>

                        <BsCalendar3
                            size={17}
                            style={{ flexShrink: 0, opacity: 0.75 }}
                        />
                    </button>
                </div>

                {/* Actions */}
                <div style={{
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'center',
                }}>
                    <button
                        type="button"
                        style={{
                            ...commonStyle.popupCreateButton,
                            padding: '11px 20px',
                            fontSize: '14px',
                            borderRadius: '10px',
                            whiteSpace: 'nowrap',
                        }}
                        onClick={onApplyRange}
                    >
                        Apply
                    </button>

                    <button
                        type="button"
                        style={{
                            ...commonStyle.popupCancelButton,
                            padding: '11px 13px',
                            fontSize: '14px',
                            borderRadius: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                        onClick={onResetRange}
                        aria-label="Reset date range"
                        title="Reset"
                    >
                        <BsArrowCounterclockwise size={17} />
                    </button>
                </div>
            </div>

            {/* Validation error */}
            {pickerError && (
                <div style={{
                    color: '#d32f2f',
                    fontSize: '13px',
                    marginTop: '2px',
                }}>
                    {pickerError}
                </div>
            )}
        </div>
    );
}
