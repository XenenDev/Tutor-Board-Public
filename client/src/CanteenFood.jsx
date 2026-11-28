import React from 'react';

const Word = () => {
  return (
    <div className='board-div'>
      <h2 className="board-title">Canteen Food</h2>
      <p>This is a work in progress. For now, check the school website for today's canteen food.</p>
      <a href='https://www.huahinschool.com/lunch-and-snacks-at-hhis/' target='_blank'>
        <button>
          Canteen Menu
        </button>
      </a>
    </div>
  );
};

export default Word;