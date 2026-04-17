export default function IconButton({ children, ...props }) {
  return (
    <button
      type="button"
      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
      {...props}
    >
      {children}
    </button>
  )
}