// JS/comentarios.js
document.addEventListener('DOMContentLoaded', function() {
    cargarComentarios();
    configurarEstrellas();
    
    const formComentario = document.getElementById('formComentario');
    if (formComentario) {
        formComentario.addEventListener('submit', enviarComentario);
    }
});

function configurarEstrellas() {
    const estrellas = document.querySelectorAll('.estrella');
    const inputPuntuacion = document.getElementById('puntuacion');
    
    if (!estrellas.length || !inputPuntuacion) return;
    
    estrellas.forEach(estrella => {
        estrella.addEventListener('click', function() {
            const valor = parseInt(this.getAttribute('data-valor'));
            inputPuntuacion.value = valor;
            
            estrellas.forEach((e, index) => {
                e.classList.toggle('seleccionada', index < valor);
            });
        });
        
        estrella.addEventListener('mouseover', function() {
            const valor = parseInt(this.getAttribute('data-valor'));
            
            estrellas.forEach((e, index) => {
                e.style.color = index < valor ? '#ffc107' : '#ddd';
            });
        });
        
        estrella.addEventListener('mouseout', function() {
            const valorSeleccionado = parseInt(inputPuntuacion.value) || 0;
            
            estrellas.forEach((e, index) => {
                e.style.color = index < valorSeleccionado ? '#ffc107' : '#ddd';
            });
        });
    });
}

function enviarComentario(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const datos = Object.fromEntries(formData);
    
    // Validación básica
    if (!datos.puntuacion) {
        mostrarMensaje('Por favor, selecciona una puntuación', 'error');
        return;
    }
    
    fetch('/api/comentarios', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(datos)
    })
    .then(response => response.json())
    .then(resultado => {
        if (resultado.exito) {
            mostrarMensaje('¡Comentario enviado con éxito! Gracias por tu opinión.', 'exito');
            e.target.reset();
            document.querySelectorAll('.estrella').forEach(e => {
                e.classList.remove('seleccionada');
                e.style.color = '#ddd';
            });
            document.getElementById('puntuacion').value = '';
            cargarComentarios();
        } else {
            mostrarMensaje(resultado.error || 'Error al enviar el comentario', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        mostrarMensaje('Error de conexión. Inténtalo de nuevo.', 'error');
    });
}

function cargarComentarios() {
    const container = document.getElementById('comentarios-container');
    if (!container) return;
    
    fetch('/api/comentarios')
    .then(response => {
        if (!response.ok) throw new Error('Error en la respuesta');
        return response.json();
    })
    .then(comentarios => {
        container.innerHTML = '';
        
        if (!comentarios || comentarios.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #666;">No hay comentarios aún. ¡Sé el primero en comentar!</p>';
            return;
        }
        
        comentarios.forEach(comentario => {
            const elemento = crearElementoComentario(comentario);
            container.appendChild(elemento);
        });
    })
    .catch(error => {
        console.error('Error al cargar comentarios:', error);
        container.innerHTML = '<p class="mensaje error">Error al cargar los comentarios.</p>';
    });
}

function crearElementoComentario(comentario) {
    const div = document.createElement('div');
    div.className = 'comentario-item';
    
    let estrellasHTML = '';
    for (let i = 1; i <= 5; i++) {
        estrellasHTML += i <= comentario.puntuacion ? '★' : '☆';
    }
    
    div.innerHTML = `
        <div class="comentario-header">
            <div>
                <span class="comentario-autor">${escapeHtml(comentario.nombre)}</span>
                ${comentario.producto ? `<span class="comentario-producto">- ${escapeHtml(comentario.producto)}</span>` : ''}
            </div>
            <div class="comentario-puntuacion">${estrellasHTML}</div>
        </div>
        <div class="comentario-texto">${escapeHtml(comentario.comentario)}</div>
        <div class="comentario-fecha">${formatearFecha(comentario.fecha)}</div>
    `;
    
    return div;
}

function formatearFecha(fechaString) {
    try {
        const fecha = new Date(fechaString);
        return fecha.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch (error) {
        return 'Fecha no disponible';
    }
}

function mostrarMensaje(texto, tipo) {
    const mensajesAnteriores = document.querySelectorAll('.mensaje');
    mensajesAnteriores.forEach(m => m.remove());
    
    const mensaje = document.createElement('div');
    mensaje.className = `mensaje ${tipo}`;
    mensaje.textContent = texto;
    
    const formulario = document.querySelector('.formulario-comentario');
    if (formulario) {
        formulario.parentNode.insertBefore(mensaje, formulario.nextSibling);
    }
    
    setTimeout(() => {
        if (mensaje.parentNode) {
            mensaje.parentNode.removeChild(mensaje);
        }
    }, 5000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}