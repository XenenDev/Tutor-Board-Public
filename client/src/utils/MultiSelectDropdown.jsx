import React, { useState, useEffect } from 'react';
import '../App.css';

const MultiSelectDropdown = ({ onSelectChange, options, dropdownName, defaultSelected, quickSelectButtonsVisible }) => {
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  // Set the selected options from defaultSelected prop on initial mount
  useEffect(() => {
    if (defaultSelected) {
      setSelectedOptions(defaultSelected || []);
      onSelectChange(defaultSelected || []);
    }
  }, []);
  

  const toggleDropdown = (event) => {
    event.preventDefault();
    setIsOpen((prev) => !prev);
  };

  // Update selected options list
  const handleCheckboxChange = (option) => {
    setSelectedOptions((prev) => {
      const newSelected = prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option];

      // Call the onSelectChange function to notify parent component
      onSelectChange(newSelected);

      return newSelected;
    });
  };

  const handleQuickSelect = (event, selectAll) => {
    event.preventDefault();
    const newSelected = selectAll ? options.map(option => option.value) : [];
    setSelectedOptions(newSelected);
    onSelectChange(newSelected);
  };

  return (
      <div className="select-dropdown">
        <div className='dropdown-buttons'>
          <button 
            className={isOpen ? 'danger-button' : null}
            onClick={(event) => toggleDropdown(event)}>
              {isOpen ? 'Close' : dropdownName}
          </button>

          {quickSelectButtonsVisible && isOpen && (selectedOptions.length === options.length ?
            <button onClick={(event) => handleQuickSelect(event, false)}>Deselect All</button> 
            : 
            <button onClick={(event) => handleQuickSelect(event, true)}>Select All</button> 
          )}
        </div>
        {isOpen && (
          <div className="select-dropdown-content">
            {options.map((option) => (
              <label key={option.value}>
                <input
                  type="checkbox"
                  checked={selectedOptions.includes(option.value)}
                  onChange={() => handleCheckboxChange(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
        )}
      </div>
  );
};

export default MultiSelectDropdown;
