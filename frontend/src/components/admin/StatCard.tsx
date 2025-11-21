import React from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  onClick: () => void;
  bgColor?: string;
}

export default function StatCard({
  title,
  value,
  icon,
  onClick,
  bgColor = "bg-gray-50",
}: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center hover:shadow-md transition duration-200 active:scale-[0.98]`}
    >
      <div className={`h-10 w-10 rounded-xl ${bgColor} flex items-center justify-center`}>
        {icon}
      </div>
      <div className="ml-4">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          {title}
        </p>
        <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  );
}
