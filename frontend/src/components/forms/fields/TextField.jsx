import { useId } from "react"

export default function TextField({ label, asterisk, className, rightSection = null, ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">{label}{" "}
        <span className="text-red-500">{(asterisk || props.required) && "*"}</span>
      </label>
      <div className="relative">
        <input
          id={id}
          className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all disabled:opacity-50"
          {...props}
        />
        {rightSection}
      </div>

    </div>
  )
}