package com.bewakoof.rebuilt.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "colors")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ColorInfo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 64)
    private String name;

    @Column(nullable = false, length = 7, columnDefinition = "CHAR(7)")
    private String hex;

    @Column(nullable = false)
    private Short hue;

    @Column(nullable = false)
    private Byte saturation;

    @Column(nullable = false)
    private Byte lightness;

    @Column(name = "is_neutral", nullable = false)
    private Boolean isNeutral;
}
