-- Enable made-to-order purchases only for the five approved listings.
-- Keep physical inventory unchanged; orderLimit is the per-order limit.
do $$
declare
  changed_count integer;
begin
  update public.store_products
  set tags = array_append(array_remove(array_remove(tags, 'solo-consulta'), 'destacado-tienda'), 'destacado-tienda'),
      description = regexp_replace(description, ' Consulta el plazo con Kora[.]$', ''),
      customization = coalesce(customization, '{}'::jsonb) || jsonb_build_object(
        'orderLimit', case when id = 'soporte-celular-para-monitor' then 12 else 100 end,
        'deliveryBusinessDays', jsonb_build_array(7, 8)
      )
  where id in (
    'llavero-3-en-1-con-logo',
    'llavero-abridor-esmalte',
    'llavero-estuche-anillos-con-logo',
    'llavero-barra-chocolate',
    'soporte-celular-para-monitor'
  )
  and is_active
  and stock = 0
  and 'bajo-pedido' = any(tags)
  and 'solo-consulta' = any(tags);
  get diagnostics changed_count = row_count;
  if changed_count <> 5 then
    raise exception 'Expected five made-to-order listings ready to activate, found %', changed_count;
  end if;
end $$;
