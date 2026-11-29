export default function Aviso({ tipo = "erro", children }) {
  const classe = tipo === "sucesso" ? "aviso aviso-sucesso" : "aviso aviso-erro";
  const role = tipo === "sucesso" ? "status" : "alert";
  return (
    <div className={classe} role={role}>
      {children}
    </div>
  );
}