
-- 1. PERFILES (extiende auth.users)
CREATE TABLE perfiles (
  id               UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre           TEXT,
  apellido         TEXT,
  tipo_documento   TEXT DEFAULT 'CC' CHECK (tipo_documento IN ('CC', 'CE', 'NIT', 'PA')),
  numero_documento TEXT,
  telefono         TEXT,
  direccion        TEXT,
  ciudad           TEXT,
  departamento     TEXT,
  rol              TEXT NOT NULL DEFAULT 'cliente' CHECK (rol IN ('cliente', 'admin')),
  created_at       TIMESTAMPTZ DEFAULT NOW()
);


ALTER TABLE public.perfiles
  ALTER COLUMN nombre SET NOT NULL,
  ALTER COLUMN apellido SET NOT NULL,
  ALTER COLUMN tipo_documento SET NOT NULL,
  ALTER COLUMN numero_documento SET NOT NULL,
  ALTER COLUMN telefono SET NOT NULL;


-- 2. PRODUCTOS
CREATE TABLE productos (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre           TEXT NOT NULL,
  descripcion      TEXT,
  precio           NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
  precio_anterior  NUMERIC(10, 2) CHECK (precio_anterior >= 0),
  categoria        TEXT,
  genero           TEXT CHECK (genero IN ('hombre', 'mujer', 'unisex')),
  imagen           TEXT,
  imagenes         TEXT[],
  calificacion     NUMERIC(3, 2) DEFAULT 0 CHECK (calificacion BETWEEN 0 AND 5),
  resenas          INT DEFAULT 0,
  nuevo            BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);


-- 3. VARIANTES (stock por talla y color)
CREATE TABLE variantes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  talla       TEXT NOT NULL,
  color       TEXT NOT NULL,
  stock       INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (producto_id, talla, color)
);


-- 4. PEDIDOS
CREATE TABLE pedidos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  cliente_info JSONB,
  total       NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
  estado      TEXT NOT NULL DEFAULT 'pendiente'
                CHECK (estado IN ('pendiente', 'pagado', 'enviado', 'entregado', 'cancelado')),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);


-- edicion de los pedidos para el admin _crypto_aead_det_decrypt

ALTER TABLE public.pedidos ADD CONSTRAINT fk_pedidos_perfiles FOREIGN KEY (usuario_id) REFERENCES public.perfiles(id)



-- 5. DETALLES_PEDIDO
CREATE TABLE detalles_pedido (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id       UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id     UUID REFERENCES productos(id) ON DELETE SET NULL,
  cantidad        INT NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10, 2) NOT NULL CHECK (precio_unitario >= 0),
  variante_info   JSONB
);


-- 6. RESEÑAS
CREATE TABLE resenas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  usuario_id  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  calificacion INT NOT NULL CHECK (calificacion BETWEEN 1 AND 5),
  comentario  TEXT,
  imagenes    TEXT[],
  fecha       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (producto_id, usuario_id)   -- Evita reseñas duplicadas por usuario
);


-- 7. PROMOCIONES
CREATE TABLE promociones (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre               TEXT NOT NULL,
  descuento_porcentaje NUMERIC(5, 2) NOT NULL CHECK (descuento_porcentaje BETWEEN 0 AND 100),
  fecha_inicio         DATE NOT NULL,
  fecha_fin            DATE NOT NULL,
  activa               BOOLEAN DEFAULT TRUE,
  categoria            TEXT,
  created_at           TIMESTAMPTZ DEFAULT NOW()
);



-- TRIGGER: Crear perfil automáticamente al registrar un usuario

CREATE OR REPLACE FUNCTION crear_perfil_nuevo_usuario()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.perfiles (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION crear_perfil_nuevo_usuario();





-- PASO 2: Actualizar la función del trigger
-- Para que ya NO inserte el perfil automáticamente

CREATE OR REPLACE FUNCTION public.crear_perfil_nuevo_usuario()
RETURNS TRIGGER AS $$
BEGIN
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;




-- Activa Row Level Security en cada tabla
ALTER TABLE perfiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos       ENABLE ROW LEVEL SECURITY;
ALTER TABLE variantes       ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos         ENABLE ROW LEVEL SECURITY;
ALTER TABLE detalles_pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE resenas         ENABLE ROW LEVEL SECURITY;
ALTER TABLE promociones     ENABLE ROW LEVEL SECURITY;



-- Todo usuario autenticado ve su propio perfil
CREATE POLICY "Usuario ve su propio perfil"
  ON perfiles FOR SELECT
  USING (auth.uid() = id);

-- Admin ve todos los perfiles
CREATE POLICY "Admin ve todos los perfiles"
  ON perfiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM perfiles WHERE id = auth.uid() AND rol = 'admin'
    )
  );

-- Usuario actualiza su propio perfil
CREATE POLICY "Usuario actualiza su perfil"
  ON perfiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);





-- Cualquiera (incluso sin login) puede ver productos
CREATE POLICY "Productos visibles para todos"
  ON productos FOR SELECT
  USING (true);

-- Solo admin puede crear, editar o eliminar productos
CREATE POLICY "Admin gestiona productos"
  ON productos FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM perfiles WHERE id = auth.uid() AND rol = 'admin'
    )
  );



-- Cualquiera puede ver el stock de las variantes
CREATE POLICY "Variantes visibles para todos"
  ON variantes FOR SELECT
  USING (true);

-- Solo admin puede modificar variantes
CREATE POLICY "Admin gestiona variantes"
  ON variantes FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM perfiles WHERE id = auth.uid() AND rol = 'admin'
    )
  );



-- Usuario autenticado solo ve sus propios pedidos
CREATE POLICY "Usuario ve sus pedidos"
  ON pedidos FOR SELECT
  USING (auth.uid() = usuario_id);

-- Admin ve todos los pedidos
CREATE POLICY "Admin ve todos los pedidos"
  ON pedidos FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM perfiles WHERE id = auth.uid() AND rol = 'admin'
    )
  );

-- Usuario autenticado puede crear un pedido
CREATE POLICY "Usuario crea pedido"
  ON pedidos FOR INSERT
  WITH CHECK (auth.uid() = usuario_id);

-- Admin puede actualizar el estado de cualquier pedido
CREATE POLICY "Admin actualiza pedidos"
  ON pedidos FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM perfiles WHERE id = auth.uid() AND rol = 'admin'
    )
  );



  -- Usuario ve los detalles de sus propios pedidos
CREATE POLICY "Usuario ve detalles de sus pedidos"
  ON detalles_pedido FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM pedidos
      WHERE pedidos.id = detalles_pedido.pedido_id
        AND pedidos.usuario_id = auth.uid()
    )
  );

-- Admin ve todos los detalles
CREATE POLICY "Admin ve todos los detalles"
  ON detalles_pedido FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM perfiles WHERE id = auth.uid() AND rol = 'admin'
    )
  );

-- Sistema puede insertar detalles al crear el pedido
CREATE POLICY "Insertar detalles de pedido"
  ON detalles_pedido FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM pedidos
      WHERE pedidos.id = detalles_pedido.pedido_id
        AND pedidos.usuario_id = auth.uid()
    )
  );





-- Todos pueden leer las reseñas
CREATE POLICY "Reseñas visibles para todos"
  ON resenas FOR SELECT
  USING (true);

-- Usuario autenticado puede crear una reseña
CREATE POLICY "Usuario crea reseña"
  ON resenas FOR INSERT
  WITH CHECK (auth.uid() = usuario_id);

-- Usuario solo edita su propia reseña
CREATE POLICY "Usuario edita su reseña"
  ON resenas FOR UPDATE
  USING (auth.uid() = usuario_id);

-- Usuario solo borra su propia reseña
CREATE POLICY "Usuario borra su reseña"
  ON resenas FOR DELETE
  USING (auth.uid() = usuario_id);




-- Todos pueden ver las promociones activas
CREATE POLICY "Promociones activas visibles"
  ON promociones FOR SELECT
  USING (activa = true);

-- Admin ve y gestiona todas las promociones
CREATE POLICY "Admin gestiona promociones"
  ON promociones FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM perfiles WHERE id = auth.uid() AND rol = 'admin'
    )
  );






-- insertar productos 

INSERT INTO productos (nombre, descripcion, precio, categoria, genero, imagen, nuevo)
VALUES (
  'Jean CArgo Azul',
  'Jean Cargo de tiro alto en denim azul. Corte amplio y cómodo.',
  89900,
  'Cargo',
  'hombre',
  'https://easjvxuqyoumawiijivf.supabase.co/storage/v1/object/public/productos/jean-cargo-azul.web.webp',
  true
);

UPDATE productos SET nombre = 'Jean Cargo Azul' WHERE nombre = 'Jean CArgo Azul';



SELECT * FROM productos;

INSERT INTO variantes (producto_id, talla, color, stock) VALUES
('e1d1cc78-618f-4aa1-9f52-22232a0c4ce9', '28', 'azul', 10),
('e1d1cc78-618f-4aa1-9f52-22232a0c4ce9', '30', 'azul', 15),
('e1d1cc78-618f-4aa1-9f52-22232a0c4ce9', '32', 'azul', 12),
('e1d1cc78-618f-4aa1-9f52-22232a0c4ce9', '34', 'azul', 8);



-- creando prodductos 


INSERT INTO productos (nombre, descripcion, precio, categoria, genero, imagen, nuevo) VALUES
('Jean Slim Clasico', 'Jean slim fit en denim azul comodo.', 95000, 'slim', 'mujer', 'https://easjvxuqyoumawiijivf.supabase.co/storage/v1/object/public/productos/1.webp', true),
('Jean Mom Negro', 'Jean mom fit tiro alto comodo para el dia a dia', 79900, 'mom', 'mujer', 'https://easjvxuqyoumawiijivf.supabase.co/storage/v1/object/public/productos/3.png', false),
('Jean Recto Azul', 'Jean corte recto gris Estilo deportivo y comodo para vestir', 85000, 'recto', 'hombre', 'https://easjvxuqyoumawiijivf.supabase.co/storage/v1/object/public/productos/4.png', true),
('Jean Cargo Gris', 'Jean Cargo gris Estilo deportivo y comodo para vestir', 75000, 'cargo', 'mujer', 'https://easjvxuqyoumawiijivf.supabase.co/storage/v1/object/public/productos/5.png', true),
('Jean Deportivo Gris', 'Jean corte recto gris Estilo deportivo y comodo para vestir', 60000, 'recto', 'hombre', 'https://easjvxuqyoumawiijivf.supabase.co/storage/v1/object/public/productos/6.png', true),
('Jean Mom Azul', 'Jean Mom Azul Estilo deportivo y comodo para vestir', 73000, 'Mom', 'hombre', 'https://easjvxuqyoumawiijivf.supabase.co/storage/v1/object/public/productos/7.png', true),
('Jean Mom Negro', 'Jean Mom Negro Estilo deportivo y comodo para vestir el dia a dia ', 79000, 'Mom', 'mujer', 'https://easjvxuqyoumawiijivf.supabase.co/storage/v1/object/public/productos/8.png', true);


 SELECT id, nombre FROM productos;

-- emtrando datos a los productos 
INSERT INTO variantes (producto_id, talla, color, stock) VALUES
('fd05c47c-75c2-4dce-88ed-6a09b6ee5d7f', '30', 'azul claro', 20),
('fd05c47c-75c2-4dce-88ed-6a09b6ee5d7f', '32', 'azul claro', 20),
('a9bbc4bc-799a-4eba-bf89-28c40d6625c9', '28', 'negro', 30),
('a9bbc4bc-799a-4eba-bf89-28c40d6625c9', '30', 'negro', 30),
('a9bbc4bc-799a-4eba-bf89-28c40d6625c9', '32', 'negro', 30),
('7f7041b9-393e-430d-a56b-2034632acb6c', '28', 'azul', 25),
('7f7041b9-393e-430d-a56b-2034632acb6c', '34', 'azul', 25),
('d6e6bbe8-5d68-4826-bf52-7b0be58dfe43', '36', 'azul claro', 20),
('d6e6bbe8-5d68-4826-bf52-7b0be58dfe43', '32', 'azul claro', 20),
('d6e6bbe8-5d68-4826-bf52-7b0be58dfe43', '30', 'azul claro', 20),
('312afc76-2be5-4eb0-96a4-9f97c554c3a9', '32', 'gris', 20),
('312afc76-2be5-4eb0-96a4-9f97c554c3a9', '34', 'gris', 20),
('90613197-fe9e-4cca-b0f5-98364768007d', '36', 'azul', 20),
('90613197-fe9e-4cca-b0f5-98364768007d', '30', 'azul', 20),
('f484aabf-410b-4236-bf92-33d6e5fc694d', '28', 'negro', 25),
('f484aabf-410b-4236-bf92-33d6e5fc694d', '32', 'negro', 25),
('f484aabf-410b-4236-bf92-33d6e5fc694d', '36', 'negro', 25);

UPDATE productos SET nombre = 'Jean Mom Negro'
WHERE id = 'f484aabf-410b-4236-bf92-33d6e5fc694d';


UPDATE productos SET nombre = 'Jean Clasico azul'
WHERE id = '90613197-fe9e-4cca-b0f5-98364768007d';



-- cambio de las rls 

-- 1. Crear función segura para verificar si es admin
CREATE OR REPLACE FUNCTION es_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.perfiles
    WHERE id = auth.uid() AND rol = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- 2. Reemplazar las políticas que causan recursión

-- PERFILES: quitar la política de admin que se auto-consulta
DROP POLICY IF EXISTS "Admin ve todos los perfiles" ON perfiles;
CREATE POLICY "Admin ve todos los perfiles"
  ON perfiles FOR SELECT
  USING (es_admin());

-- PRODUCTOS
DROP POLICY IF EXISTS "Admin gestiona productos" ON productos;
CREATE POLICY "Admin gestiona productos"
  ON productos FOR ALL
  USING (es_admin());

-- VARIANTES
DROP POLICY IF EXISTS "Admin gestiona variantes" ON variantes;
CREATE POLICY "Admin gestiona variantes"
  ON variantes FOR ALL
  USING (es_admin());

-- PEDIDOS
DROP POLICY IF EXISTS "Admin ve todos los pedidos" ON pedidos;
CREATE POLICY "Admin ve todos los pedidos"
  ON pedidos FOR SELECT
  USING (es_admin());

DROP POLICY IF EXISTS "Admin actualiza pedidos" ON pedidos;
CREATE POLICY "Admin actualiza pedidos"
  ON pedidos FOR UPDATE
  USING (es_admin());

-- DETALLES_PEDIDO
DROP POLICY IF EXISTS "Admin ve todos los detalles" ON detalles_pedido;
CREATE POLICY "Admin ve todos los detalles"
  ON detalles_pedido FOR SELECT
  USING (es_admin());

-- PROMOCIONES
DROP POLICY IF EXISTS "Admin gestiona promociones" ON promociones;
CREATE POLICY "Admin gestiona promociones"
  ON promociones FOR ALL
  USING (es_admin());





-- ============================================================
-- FUNCIÓN: Recalcula calificación y total de reseñas
-- Se ejecuta automáticamente después de cada INSERT, UPDATE
-- o DELETE en la tabla "resenas".
-- ============================================================
CREATE OR REPLACE FUNCTION actualizar_calificacion_producto()
RETURNS TRIGGER AS $$
DECLARE
  v_producto_id UUID;
  v_promedio NUMERIC;
  v_total INT;
BEGIN
  -- En DELETE usamos OLD (la fila que se eliminó)
  -- En INSERT / UPDATE usamos NEW (la fila nueva o modificada)
  IF TG_OP = 'DELETE' THEN
    v_producto_id := OLD.producto_id;
  ELSE
    v_producto_id := NEW.producto_id;
  END IF;

  -- Calcula el promedio y el conteo de reseñas para ese producto
  SELECT 
    COALESCE(ROUND(AVG(calificacion)::NUMERIC, 1), 0),
    COUNT(*)
  INTO v_promedio, v_total
  FROM resenas
  WHERE producto_id = v_producto_id;

  -- Actualiza los campos en la tabla productos
  UPDATE productos
  SET 
    calificacion = v_promedio,
    resenas      = v_total
  WHERE id = v_producto_id;

  -- Retorna la fila correcta según la operación
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ============================================================
-- TRIGGER: Llama a la función anterior
-- Se activa DESPUÉS de cualquier cambio en "resenas"
-- ============================================================
DROP TRIGGER IF EXISTS trigger_calificacion_resena ON resenas;

CREATE TRIGGER trigger_calificacion_resena
AFTER INSERT OR UPDATE OR DELETE ON resenas
FOR EACH ROW
EXECUTE FUNCTION actualizar_calificacion_producto();






-- La política verifica en el servidor que el usuario tenga
-- un pedido pagado/enviado/entregado con ese producto exacto.
-- Ningún usuario puede saltarse esto, ni desde Postman,
-- ni manipulando el JavaScript del navegador.
POLICY "Solo compradores pueden reseñar"
  ON resenas FOR INSERT
  -- Comprueba que exista un pedido del usuario con ese producto
  -- en estado pagado, enviado o entregado




-- agregando los campos de wompi a la tabla pedidos 


ALTER TABLE pedidos
  ADD COLUMN wompi_referencia TEXT UNIQUE,       -- Referencia enviada a Wompi
  ADD COLUMN wompi_transaction_id TEXT,           -- ID de transacción que devuelve Wompi  
  ADD COLUMN wompi_payment_method TEXT,           -- Nequi, Bancolombia, tarjeta, etc.
  ADD COLUMN wompi_estado TEXT DEFAULT 'PENDING'; -- Estado que reporta Wompi


select * from perfiles;


-- 1. Agregar la columna de email a la tabla perfiles
ALTER TABLE public.perfiles 
ADD COLUMN IF NOT EXISTS email text;

-- 2. Rellenar la nueva columna con los correos de los usuarios ya existentes
--    (Copiándolos de la tabla interna de usuarios de Supabase)
UPDATE public.perfiles
SET email = auth.users.email
FROM auth.users
WHERE public.perfiles.id = auth.users.id;


select * from pedidos;




-- Permite al usuario actualizar sus propios pedidos (necesario para guardar la ref de Wompi y el estado de pago)
CREATE POLICY "Usuario actualiza su propio pedido"
  ON pedidos FOR UPDATE
  USING (auth.uid() = usuario_id)
  WITH CHECK (auth.uid() = usuario_id);






-- Permite a los administradores cambiar el rol de otros usuarios
CREATE POLICY "Admins pueden actualizar perfiles"
ON public.perfiles
FOR UPDATE
USING (
  (SELECT rol FROM public.perfiles WHERE id = auth.uid()) = 'admin'
);
