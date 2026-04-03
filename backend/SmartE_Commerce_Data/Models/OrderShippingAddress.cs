using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace FinalProj.Models;

[Table("OrderShippingAddress")]
public partial class OrderShippingAddress
{
    [Key]
    public int OrderShippingAddressId { get; set; }

    public int OrderId { get; set; }

    [StringLength(100)]
    public string FullName { get; set; } = null!;

    [StringLength(100)]
    public string Email { get; set; } = null!;

    [StringLength(20)]
    public string Phone { get; set; } = null!;

    [StringLength(150)]
    public string Street { get; set; } = null!;

    [StringLength(80)]
    public string City { get; set; } = null!;

    [StringLength(80)]
    public string State { get; set; } = null!;

    [StringLength(20)]
    public string ZipCode { get; set; } = null!;

    [StringLength(80)]
    public string Country { get; set; } = null!;

    [ForeignKey("OrderId")]
    [InverseProperty("ShippingAddress")]
    public virtual Order Order { get; set; } = null!;
}
