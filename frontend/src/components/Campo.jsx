export default function Campo({
  id,
  label,
  tipo = "text",
  valor,
  onChange,
  erro,
  autoComplete,
  min,
  max,
  step,
  required,
}) {
  const erroId = erro ? `${id}-erro` : undefined;
  return (
    <div className="campo">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={tipo}
        value={valor}
        onChange={onChange}
        autoComplete={autoComplete}
        min={min}
        max={max}
        step={step}
        required={required}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erroId}
        className={erro ? "campo-input campo-input-erro" : "campo-input"}
      />
      {erro ? (
        <p id={erroId} className="campo-erro">
          {erro}
        </p>
      ) : null}
    </div>
  );
}