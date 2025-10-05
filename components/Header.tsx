import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="p-4 border-b border-gray-700 bg-gray-800/50 backdrop-blur-sm sticky top-0 z-10">
      <h1 className="text-xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
        BlackpepperK 와 함께 하는 이미지 스튜디오
      </h1>
    </header>
  );
};

export default Header;