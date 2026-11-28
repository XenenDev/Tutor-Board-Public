import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from './contexts/AuthContext';
import httpClient from './utils/httpClient';
import {CreateNoticeModal, EditNoticeModal} from './modals/NoticeModal'
import MultiSelectDropdown from './utils/MultiSelectDropdown';
import SchoolYearsFormatter from './utils/SchoolYearsFormatter';
import ToastNotification, { useToast } from './utils/ToastNotification';
import { useDate } from './contexts/DateContext';

const targetOptions = [
  { value: 7, label: "Year 7" },
  { value: 8, label: "Year 8" },
  { value: 9, label: "Year 9" },
  { value: 10, label: "Year 10" },
  { value: 11, label: "Year 11" },
  { value: 12, label: "Year 12" },
  { value: 13, label: "Year 13" }
];

const Notices = () => {
  const [notices, setNotices] = useState(null);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [showEditView, setShowEditView] = useState(false);
  const [noticeToEdit, setNoticeToEdit] = useState({});
  const [selectedTargets, setSelectedTargets] = useState(() => {
    // Initialize selectedTargets from localStorage if available
    const savedTargets = localStorage.getItem('selectedTargets');
    return savedTargets ? JSON.parse(savedTargets) : targetOptions.map(option => option.value);
  });
  const [error, setError] = useState(null);
  const inAction = useRef(false);

  const { toast, showToast, closeToast } = useToast();
  const { isAuthenticated } = useAuth();
  const { getDayOffset, getDateWithOffset } = useDate();

  //Runs when component is instanced
  useEffect(() => {
    fetchAndDisplayNotices(); //show notices
    
    //set up function to fetch notices every 60 seconds to keep it updated.
    const intervalId = setInterval(fetchAndDisplayNotices, 60000); //refreshes every 60 seconds
    return () => clearInterval(intervalId);
  }, [getDateWithOffset]); // Re-fetch when date changes

  useEffect(() => {
    localStorage.setItem('selectedTargets', JSON.stringify(selectedTargets));
  }, [selectedTargets]);

  //fetch notices and set variable containing notices to the notices which have been fetched.
  const fetchAndDisplayNotices = async () => {
    try {
      const currentDate = getDateWithOffset().toISOString().split('T')[0];
      const response = await httpClient.get(`/notices?currentDate=${encodeURIComponent(currentDate)}`);
      setNotices(response.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching notices:', error);
      setError("Something went wrong while trying to fetch today's notices");
    }
  };

  //function that recieves form data and sends it to the backend
  const handleCreateNotice = async (data) => {
    if (!isAuthenticated) {
      showToast("Couldn't authenticate user, perhaps try logging back in.", 'error')
      return;
    }

    if (inAction.current) return;

    if (!validateNoticeData(data)) return; //validate form data

    inAction.current = true;
    
    try {
      const response = await httpClient.post('/notices', data);
      
      showToast(response.data.message, 'success');
      fetchAndDisplayNotices();
      setCreateModalOpen(false);
    } catch (error) {
      console.error('Error creating notice:', error);
      const errorMessage = error.response?.data?.message || "Something went wrong when trying to create a new notice!";
      showToast(errorMessage, 'error');
    } finally {
      inAction.current = false;
    }
  };

  //handle preparing the notice to be edited by fetching its contents, the code to handle submission is below
  const handleEditNotice = async (noticeID) => { 
    try {
      const fetchedNotice = await fetchNotice(noticeID);
      if (!fetchedNotice) throw new Error('Notice that tried to be fetched failed, likely could not be found');
      
      setNoticeToEdit(fetchedNotice); //the edit modal then takes the data from this variable to fill in the forms
      setEditModalOpen(true); //pop that sucker
    } catch (error) {
      console.error('Error fetching notice for edit:', error);
      showToast("Oops! The notice you tried to edit couldn't be found.", 'error');
      fetchAndDisplayNotices();
    }
  };

  //handle the actual submission of the edit, to the backend
  const handleSubmitEdit = async (data, noticeID) => {
    if (!isAuthenticated) {
      showToast("Couldn't authenticate user, perhaps try logging back in.", 'error')
      return;
    }

    if (inAction.current) return;

    if (!validateNoticeData(data)) return;

    inAction.current = true;
    
    //edit by ID, hand in new notice data
    try {
      const response = await httpClient.put(`/notices/${noticeID}`, data);
      
      showToast(response.data.message, 'success');
      fetchAndDisplayNotices();
      setEditModalOpen(false);
    } catch (error) {
      console.error('Error editing notice:', error);
      const errorMessage = error.response?.data?.message || "Something went wrong when trying to edit the notice!";
      showToast(errorMessage, 'error');
    } finally {
      inAction.current = false;
    }
  };

  const handleDeleteNotice = async (noticeID) => {
    if (!isAuthenticated) {
      showToast("Couldn't authenticate user, perhaps try logging back in.", 'error')
      return;
    }

    if (inAction.current) return;

    if (!window.confirm("Are you sure you want to delete this notice? This action cannot be undone.")) return;

    inAction.current = true;

    //delete by notice ID
    try {
      const response = await httpClient.delete(`/notices/${noticeID}`);
      
      showToast(response.data.message, 'success');
      fetchAndDisplayNotices();
    } catch (error) {
      console.error('Error deleting notice:', error);
      const errorMessage = error.response?.data?.message || "Couldn't delete notice! It may be already deleted.";
      showToast(errorMessage, 'error');
    } finally {
      inAction.current = false;
    }
  };

  //fetch single notice by ID
  const fetchNotice = async (noticeID) => {
    try {
      const response = await httpClient.get(`/notices/${noticeID}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching notice:', error);
      return null;
    }
  };

  const validateNoticeData = (data) => {
    if (data.target.length === 0) {
      showToast('Please select at least one target group.', 'error');
      return false;
    }
    if (data.title.length > 80) {
      showToast("Your notice title is too long (maximum 80 characters)", 'error');
      return false;
    }
    if (data.description.length > 1024) {
      showToast("Your description is too long (maximum 1024 characters)", 'error');
      return false;
    }

    const startDateObj = new Date(data.startDate);
    const endDateObj = new Date(data.endDate);
  
    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
      showToast("Please enter a valid date range.", 'error');
      return false;
    }
      if (startDateObj > endDateObj) {
      showToast("The start date must be before or equal to the end date.", 'error');
      return false;
    }

    return true;
  };

  // Function to isolate Markdown-style links and turn them into <a> tags for notice descriptions
  const linkify = (text) => {
    if (!text) return '';

    // Regex to match Markdown-style links [text](url)
    const markdownLinkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

    // Regex to match text within <<<>>> delimiters
    const tripleCharPattern = /<<<[\s\S]*?>>>/g;

    // Remove text within triple <<<>>> characters
    let cleanedText = text.replace(tripleCharPattern, '');

    // Replace matches with corresponding <a> tags
    return cleanedText.replace(markdownLinkPattern, (match, linkText, url) => {
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${linkText}</a>`;
    });

  };

  const filteredNotices = notices ? notices.filter(notice => notice.target.some(year => selectedTargets.includes(year))) : [];

  return (
    <div className='board-div'>
      <h2>Today's Notices</h2>
      <div className='notices-content-pane'>
        {
        error != null ? <h3>{error}</h3> : 
        notices === null ? (<h3>Loading Notices ...</h3>) : 
        filteredNotices.length > 0 ? (
          <ul>
            {filteredNotices.map(notice => (
              <li key={notice.id}>
                <h3>{notice.title}</h3>
                <p className='notice-description' dangerouslySetInnerHTML={{ __html: linkify(notice.description) }}></p>
                <SchoolYearsFormatter
                  years={notice.target}
                  prepending="For year: "
                  emptyText="This notice has no target year groups specified"
                />
                {showEditView && (
                  <div>
                    <button onClick={() => handleEditNotice(notice.id)}>Edit</button>
                    <button onClick={() => handleDeleteNotice(notice.id)} className='danger-button'>Delete</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <h3>No notices for today within the selected year group(s).</h3>
        )}
      </div>

      <SchoolYearsFormatter
        years={selectedTargets}
        prepending="Showing notices for year: "
        emptyText="Select at least one year group to show notices."
      />

      <MultiSelectDropdown
        quickSelectButtonsVisible={true}
        defaultSelected={selectedTargets}
        options={targetOptions}
        onSelectChange={setSelectedTargets}
        dropdownName="Filter"
      />

      {(isAuthenticated && getDayOffset() === 0) && (
        <div>
          <button onClick={() => setCreateModalOpen(true)} className='green-button'>Add a Notice</button>
          {filteredNotices.length > 0 && 
            <button onClick={() => setShowEditView(prev => !prev)}>
              {showEditView ? "Cancel Edit" : "Edit Notices"}
            </button>
          }
        </div>
      )}

      {isCreateModalOpen && (
        <CreateNoticeModal onClose={() => setCreateModalOpen(false)} handleSubmit={handleCreateNotice}/>
      )}

      {isEditModalOpen && (
        <EditNoticeModal onClose={() => setEditModalOpen(false)} noticeToEdit={noticeToEdit} handleSubmitEdit={handleSubmitEdit}/>
      )}

      {toast && (
        <ToastNotification
          message={toast.message}
          type={toast.type}
          onClose={closeToast}
        />
      )}
    </div>
  );
};

export default Notices;
