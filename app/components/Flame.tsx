'use client';

import './flame.css';

type FlameProps = {
  show?: boolean;
  size?: number;
};

export default function Flame({ show = false, size = 90 }: FlameProps) {
  if (!show) return null;

  return (
    <div
      className="flame-wrap"
      style={{ width: `${size}px`, height: `${size * 1.4}px` }}
    >
      <div className="flame flame-back"></div>
      <div className="flame flame-middle"></div>
      <div className="flame flame-front"></div>
      <div className="flame-core"></div>
      <div className="spark spark-1"></div>
      <div className="spark spark-2"></div>
      <div className="spark spark-3"></div>
    </div>
  );
}
