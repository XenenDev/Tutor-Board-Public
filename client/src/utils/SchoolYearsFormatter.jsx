import React from 'react';

const formatSchoolYears = ({ years, prepending, emptyText }) => {
  // Sort and remove duplicates from the years array
  const sortedYears = [...new Set(years)].sort((a, b) => a - b);

  const getConsecutiveRanges = (nums) => {
    const ranges = [];
    let start = nums[0];
    let end = nums[0];

    for (let i = 1; i <= nums.length; i++) {
      if (i < nums.length && nums[i] === end + 1) {
        end = nums[i];
      } else {
        ranges.push(start === end ? `${start}` : `${start}-${end}`);
        start = nums[i];
        end = nums[i];
      }
    }

    return ranges;
  };

  return (
    <p>
      {sortedYears.length > 0 ? `${prepending}${getConsecutiveRanges(sortedYears).join(', ')}` : emptyText}
    </p>
  );
};

export default formatSchoolYears;