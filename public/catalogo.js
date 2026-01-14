// Funcionalidades del catálogo
let currentDressId = null;
function redirectToPurchase(dressId, dressName, basePrice, category) {
    // Guardar datos en localStorage o sessionStorage
    const dressData = {
        id: dressId,
        name: dressName,
        basePrice: basePrice,
        category: category,
        image: `Imagenes/vestido-${category}-${dressId}.jpg`
    };
    
    localStorage.setItem('selectedDress', JSON.stringify(dressData));
    
    // Redirigir al panel de compra
    window.location.href = 'panel-compra-renta.html';
}
// Abrir modal de renta
function openRentModal(dressId) {
    currentDressId = dressId;
    const modal = document.getElementById('rentModal');
    modal.style.display = 'block';
    
    // Establecer fecha mínima como hoy
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('rentDate').min = today;
    document.getElementById('returnDate').min = today;
}

// Cerrar modal
function closeRentModal() {
    const modal = document.getElementById('rentModal');
    modal.style.display = 'none';
    document.getElementById('rentForm').reset();
    currentDressId = null;
}

// Toggle favoritos
function toggleFavorite(button) {
    button.classList.toggle('active');
    const icon = button.querySelector('i');
    if (button.classList.contains('active')) {
        icon.classList.remove('far');
        icon.classList.add('fas');
        // Aquí puedes agregar lógica para guardar en favoritos
        console.log('Añadido a favoritos');
    } else {
        icon.classList.remove('fas');
        icon.classList.add('far');
        // Aquí puedes agregar lógica para quitar de favoritos
        console.log('Eliminado de favoritos');
    }
}

// Filtrar vestidos
function filterDresses() {
    const talla = document.getElementById('talla').value;
    const color = document.getElementById('color').value;
    const precio = document.getElementById('precio').value;
    
    // Aquí implementarías la lógica de filtrado
    console.log('Filtrando por:', { talla, color, precio });
    
    // Por ahora solo mostramos un mensaje
    alert('Funcionalidad de filtrado en desarrollo');
}

// Manejar envío del formulario de renta
document.getElementById('rentForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const rentDate = document.getElementById('rentDate').value;
    const returnDate = document.getElementById('returnDate').value;
    const dressSize = document.getElementById('dressSize').value;
    const specialRequests = document.getElementById('specialRequests').value;
    
    // Validar fechas
    if (new Date(returnDate) <= new Date(rentDate)) {
        alert('La fecha de devolución debe ser posterior a la fecha del evento');
        return;
    }
    
    try {
        // Verificar que el usuario esté autenticado
        const authResponse = await fetch('/api/auth/user', {
            credentials: 'include'
        });
        const authData = await authResponse.json();
        
        if (!authData.isAuthenticated) {
            alert('Debes iniciar sesión para rentar un vestido');
            window.location.href = 'Sesion.html';
            return;
        }
        
        // Aquí enviarías los datos al servidor
        const rentData = {
            dressId: currentDressId,
            rentDate,
            returnDate,
            size: dressSize,
            specialRequests,
            userId: authData.user.id
        };
        
        console.log('Datos de renta:', rentData);
        
        // Simular envío exitoso
        alert('¡Renta solicitada exitosamente! Te contactaremos para confirmar los detalles.');
        closeRentModal();
        
    } catch (error) {
        console.error('Error en la renta:', error);
        alert('Error al procesar la renta. Por favor, intenta nuevamente.');
    }
});

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Cerrar modal al hacer click fuera
    const modal = document.getElementById('rentModal');
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeRentModal();
        }
    });
    
    // Cerrar modal con botón
    document.querySelector('.close-modal').addEventListener('click', closeRentModal);
    document.querySelector('.cancel-btn').addEventListener('click', closeRentModal);
    
    // Favoritos
    document.querySelectorAll('.favorite-btn').forEach(button => {
        button.addEventListener('click', function() {
            toggleFavorite(this);
        });
    });
    
    // Filtros
    document.querySelectorAll('.filter-group select').forEach(select => {
        select.addEventListener('change', filterDresses);
    });
    
    // Actualizar fecha de devolución cuando cambia la fecha de renta
    document.getElementById('rentDate').addEventListener('change', function() {
        const rentDate = this.value;
        const returnDateInput = document.getElementById('returnDate');
        returnDateInput.min = rentDate;
        
        // Si la fecha de devolución es anterior a la nueva fecha de renta, resetear
        if (returnDateInput.value && returnDateInput.value < rentDate) {
            returnDateInput.value = '';
        }
    });
});