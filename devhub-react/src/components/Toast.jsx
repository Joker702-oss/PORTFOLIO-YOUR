export default function Toast({ toast }){
  return (
    <div id="toast" className={`toast ${toast.type} ${toast.show?'show':''}`}>{toast.msg}</div>
  )
}
