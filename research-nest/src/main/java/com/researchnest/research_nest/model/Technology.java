package com.researchnest.research_nest.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "technologies")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Technology {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long techId;

    @Column(nullable = false, unique = true)
    private String name;

    private String category;

    @Column(nullable = false)
    @Builder.Default
    private Integer scoreWeight = 5;

    @ManyToOne
    @JoinColumn(name = "created_by")
    private User createdBy;
}