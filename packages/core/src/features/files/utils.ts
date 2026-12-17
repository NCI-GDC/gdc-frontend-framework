import { FileDefaults } from "src/features/gdcapi/types";
import { accessTypes, AccessType, GdcFile } from "./types";

const isAccessType = (x: unknown): x is AccessType => {
  return accessTypes.some((t) => t === x);
};

const asAccessType = (x: unknown): AccessType => {
  if (isAccessType(x)) {
    return x;
  } else {
    throw new Error(`${x} is not a valid access type`);
  }
};

export const mapFileData = (files: ReadonlyArray<FileDefaults>): GdcFile[] => {
  return files.map((hit) => ({
    id: hit.id,
    submitterId: hit.submitter_id,
    access: asAccessType(hit.access),
    acl: [...hit.acl],
    createdDatetime: hit.created_datetime,
    updatedDatetime: hit.updated_datetime,
    data_category: hit.data_category,
    data_format: hit.data_format,
    dataRelease: hit.data_release,
    data_type: hit.data_type,
    file_id: hit.file_id,
    file_name: hit.file_name,
    file_size: hit.file_size,
    md5sum: hit.md5sum,
    platform: hit.platform,
    state: hit.state,
    fileType: hit.type,
    version: hit.version,
    experimental_strategy: hit.experimental_strategy,
    project_id: hit.cases?.[0]?.project?.project_id,
    annotations: hit.annotations?.map((annotation) => annotation),
    total_reads: hit.total_reads?.toLocaleString(),
    average_insert_size: hit?.average_insert_size,
    average_read_length: hit?.average_read_length,
    average_base_quality: hit?.average_base_quality,
    mean_coverage: hit?.mean_coverage,
    pairs_on_diff_chr: hit?.pairs_on_diff_chr?.toLocaleString(),
    contamination: hit?.contamination,
    contamination_error: hit?.contamination_error,
    proportion_reads_mapped: hit?.proportion_reads_mapped,
    proportion_reads_duplicated: hit?.proportion_reads_duplicated,
    proportion_base_mismatch: hit?.proportion_base_mismatch,
    proportion_targets_no_coverage: hit?.proportion_targets_no_coverage,
    proportion_coverage_10x: hit?.proportion_coverage_10x,
    proportion_coverage_30x: hit?.proportion_coverage_30x,
    msi_score: hit?.msi_score,
    msi_status: hit?.msi_status,
    cases: hit.cases?.map((caseObj) => {
      return {
        case_id: caseObj.case_id,
        submitter_id: caseObj.submitter_id,
        annotations: caseObj.annotations?.map(
          (annotation) => annotation.annotation_id,
        ),
        project: caseObj?.project
          ? {
              dbgap_accession_number: caseObj.project.dbgap_accession_number,
              disease_type: caseObj.project.disease_type,
              name: caseObj.project.name,
              primary_site: caseObj.project.primary_site,
              project_id: caseObj.project.project_id,
              releasable: caseObj.project.releasable,
              released: caseObj.project.released,
              state: caseObj.project.state,
            }
          : undefined,
        samples: caseObj.samples?.map((sample) => {
          return {
            sample_id: sample.sample_id,
            submitter_id: sample.submitter_id,
            tissue_type: sample.tissue_type,
            tumor_descriptor: sample.tumor_descriptor,
            portions: sample.portions?.map((portion) => {
              return {
                submitter_id: portion.submitter_id,
                analytes: portion.analytes?.map((analyte) => {
                  return {
                    analyte_id: analyte.analyte_id,
                    analyte_type: analyte.analyte_type,
                    submitter_id: analyte.submitter_id,
                    aliquots: analyte.aliquots?.map((aliquot) => {
                      return {
                        aliquot_id: aliquot.aliquot_id,
                        submitter_id: aliquot.submitter_id,
                      };
                    }),
                  };
                }),
                slides: portion.slides?.map((slide) => {
                  return {
                    number_proliferating_cells:
                      slide.number_proliferating_cells,
                    percent_eosinophil_infiltration:
                      slide.percent_eosinophil_infiltration,
                    percent_granulocyte_infiltration:
                      slide.percent_granulocyte_infiltration,
                    percent_inflam_infiltration:
                      slide.percent_inflam_infiltration,
                    percent_lymphocyte_infiltration:
                      slide.percent_lymphocyte_infiltration,
                    percent_monocyte_infiltration:
                      slide.percent_monocyte_infiltration,
                    percent_necrosis: slide.percent_necrosis,
                    percent_neutrophil_infiltration:
                      slide.percent_neutrophil_infiltration,
                    percent_normal_cells: slide.percent_normal_cells,
                    percent_stromal_cells: slide.percent_stromal_cells,
                    percent_tumor_cells: slide.percent_tumor_cells,
                    percent_tumor_nuclei: slide.percent_tumor_nuclei,
                    section_location: slide.section_location,
                    slide_id: slide.slide_id,
                    state: slide.state,
                    submitter_id: slide.submitter_id,
                    updated_datetime: slide.updated_datetime,
                    created_datetime: slide.created_datetime,
                  };
                }),
              };
            }),
          };
        }),
      };
    }),
    associated_entities: hit.associated_entities?.map((associated_entity) => ({
      entity_submitter_id: associated_entity.entity_submitter_id,
      entity_type: associated_entity.entity_type,
      case_id: associated_entity.case_id,
      entity_id: associated_entity.entity_id,
    })),
    analysis: hit.analysis
      ? {
          workflow_type: hit.analysis.workflow_type,
          input_files: hit.analysis.input_files?.map((file) => {
            return {
              file_name: file.file_name,
              data_category: file.data_category,
              data_type: file.data_type,
              data_format: file.data_format,
              file_size: file.file_size,
              file_id: file.file_id,
              acl: hit.acl,
              access: asAccessType(file.access),
              project_id: hit.cases?.[0].project?.project_id,
              state: file.state,
              submitterId: file.submitter_id,
              createdDatetime: file.created_datetime,
              updatedDatetime: file.updated_datetime,
              md5sum: file.md5sum,
            };
          }),
          metadata: hit.analysis.metadata
            ? {
                read_groups: hit.analysis.metadata.read_groups.map(
                  (read_group) => ({
                    read_group_id: read_group.read_group_id,
                    is_paired_end: read_group.is_paired_end,
                    read_length: read_group.read_length,
                    library_name: read_group.library_name,
                    sequencing_center: read_group.sequencing_center,
                    sequencing_date: read_group.sequencing_date,
                  }),
                ),
              }
            : undefined,
        }
      : undefined,
    downstream_analyses: hit.downstream_analyses?.map((analysis) => {
      return {
        workflow_type: analysis.workflow_type,
        output_files: analysis.output_files?.map((file) => {
          return {
            file_name: file.file_name,
            data_category: file.data_category,
            data_type: file.data_type,
            data_format: file.data_format,
            file_size: file.file_size,
            file_id: file.file_id,
            acl: hit.acl,
            access: asAccessType(file.access),
            project_id: hit.cases?.[0].project?.project_id,
            state: file.state,
            submitterId: file.submitter_id,
            createdDatetime: file.created_datetime,
            updatedDatetime: file.updated_datetime,
            md5sum: file.md5sum,
          };
        }),
      };
    }),
    index_files: hit.index_files?.map((idx) => ({
      submitterId: idx.submitter_id,
      createdDatetime: idx.created_datetime,
      updatedDatetime: idx.updated_datetime,
      data_category: idx.data_category,
      data_format: idx.data_format,
      data_type: idx.data_type,
      file_id: idx.file_id,
      file_name: idx.file_name,
      file_size: idx.file_size,
      md5sum: idx.md5sum,
      state: idx.state,
    })),
  }));
};
