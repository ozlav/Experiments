export function InputField({ label, value, onChange, placeholder = '0', prefix = '₪', suffix, type = 'number', min, max, step }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-600">{label}</label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute right-3 text-gray-400 text-sm font-medium pointer-events-none">{prefix}</span>
        )}
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          className="w-full border border-gray-200 rounded-lg py-2.5 px-3 pr-8 text-right text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 transition"
          dir="ltr"
        />
        {suffix && (
          <span className="absolute left-3 text-gray-400 text-sm pointer-events-none">{suffix}</span>
        )}
      </div>
    </div>
  );
}
