DROP POLICY IF EXISTS "publico le configuracoes" ON public.site_settings;
CREATE POLICY "publico le configuracoes" ON public.site_settings FOR SELECT USING (key = 'site' OR public.is_admin());