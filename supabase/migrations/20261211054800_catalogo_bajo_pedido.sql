-- Fabricación confirmada; conservar sólo consulta hasta definir el plazo.
update public.store_products
set tags = array_append(tags, 'bajo-pedido'),
    description = description || ' Fabricación bajo pedido. Consulta el plazo con Kora.'
where id in (
  'llavero-3-en-1-con-logo',
  'llavero-abridor-esmalte',
  'llavero-estuche-anillos-con-logo',
  'llavero-barra-chocolate',
  'soporte-celular-para-monitor'
)
and is_active
and stock = 0
and 'solo-consulta' = any(tags)
and not ('bajo-pedido' = any(tags));
