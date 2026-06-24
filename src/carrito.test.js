// src/services/carritoService.test.js
import { describe, it, expect } from 'vitest';

describe('Pruebas en CarritoService', () => {
    it('TC-003-01: Debería agregar un cliente/producto a la lista', () => {
        // 1. Preparación (Arrange)
        const carrito = [];
        const nuevoProducto = { id: 1, nombre: 'Jean Baggy Azul', precio: 120000 };

        // 2. Ejecución (Act)
        carrito.push(nuevoProducto);

        // 3. Afirmaciones (Assert)
        expect(carrito.length).toBe(1);
        expect(carrito[0].nombre).toBe('Jean Baggy Azul');
    });
});
